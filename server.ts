import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { users, schools, students, teachers, feeInvoices, salarySlips, attendanceRecords, timetableEntries, examResults, announcements, feeCategories, feeStructures, feeStructureItems, studentFeeAssignments, feeEditHistory, saasConfig } from './src/db/schema.ts';
import { eq, or, and, ne, desc, asc } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { adminAuth } from './src/lib/firebase-admin.ts';
import { requireAuth, requireRole, AuthenticatedRequest } from './src/middleware/auth.ts';

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'sgm_secret_default_jwt_key_2026';

app.use(express.json());

// Simplistic Cookie Parser Helper since we set cookies
function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach(cookie => {
    const parts = cookie.split('=');
    const name = parts[0].trim();
    const val = parts.slice(1).join('=');
    cookies[name] = decodeURIComponent(val);
  });
  return cookies;
}

// ----------------- RATE LIMITER FOR LOGIN -----------------
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

function loginRateLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  const ip = (req.headers['x-forwarded-for'] as string) || req.ip || 'unknown';
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (record && now < record.resetAt) {
    if (record.count >= MAX_ATTEMPTS) {
      const remainingMinutes = Math.ceil((record.resetAt - now) / 60000);
      return res.status(429).json({ error: `Too many login attempts. Please try again in ${remainingMinutes} minutes.` });
    }
    record.count++;
  } else {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
  }
  next();
}

// ----------------- AUTHENTICATION API ROUTES -----------------

// Verify Session (Check if cookie exists and is valid)
app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

// Username/Email + Password Login
app.post('/api/auth/login', loginRateLimiter, async (req, res) => {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Username/Email and Password are required' });
  }

  try {
    // Find user by either username or email
    const user = await db.query.users.findFirst({
      where: or(eq(users.username, identifier), eq(users.email, identifier))
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid institutional credentials' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Your account has been deactivated. Please contact administrator.' });
    }

    // Verify Password Hash
    const passwordMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid institutional credentials' });
    }

    // Update last login
    await db.update(users).set({ lastLogin: new Date() }).where(eq(users.id, user.id));

    // Sign session token
    const token = jwt.sign({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      profilePhoto: user.profilePhoto,
      schoolId: user.schoolId
    }, JWT_SECRET, { expiresIn: '7d' });

    // Set HttpOnly secure session cookie
    res.cookie('sgm_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message: 'Login successful',
      user: {
        id: user.id.toString(),
        name: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        schoolId: user.schoolId,
        avatarUrl: user.profilePhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName)}`
      },
      token
    });
  } catch (err: any) {
    console.error('Login route error:', err);
    res.status(500).json({ error: 'An error occurred during authentication' });
  }
});

// Google ID Token verification & login
app.post('/api/auth/google-login', async (req, res) => {
  const { idToken, role } = req.body;

  if (!idToken) {
    return res.status(400).json({ error: 'Google ID Token is required' });
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const email = decodedToken.email || '';
    const googleId = decodedToken.uid;
    const fullName = decodedToken.name || 'Google Authorized User';
    const profilePhoto = decodedToken.picture || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`;

    // Look for existing user
    let user = await db.query.users.findFirst({
      where: or(eq(users.googleId, googleId), eq(users.email, email))
    });

    if (!user) {
      // Create user
      const defaultRole = role || 'student';
      const username = email.split('@')[0] || `user_${Date.now()}`;
      // High-entropy random password hash
      const dummyPasswordHash = bcrypt.hashSync(Math.random().toString(36), 10);

      const inserted = await db.insert(users).values({
        username,
        email,
        passwordHash: dummyPasswordHash,
        fullName,
        role: defaultRole,
        profilePhoto,
        googleId,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning();
      user = inserted[0];
    } else {
      // Link Google Account if not linked
      if (!user.googleId) {
        await db.update(users).set({
          googleId,
          profilePhoto: user.profilePhoto || profilePhoto,
          updatedAt: new Date()
        }).where(eq(users.id, user.id));
      }
    }

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Your account has been deactivated. Please contact administrator.' });
    }

    // Update last login
    await db.update(users).set({ lastLogin: new Date() }).where(eq(users.id, user.id));

    // Sign session token
    const token = jwt.sign({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      profilePhoto: user.profilePhoto,
      schoolId: user.schoolId
    }, JWT_SECRET, { expiresIn: '7d' });

    res.cookie('sgm_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message: 'Google login successful',
      user: {
        id: user.id.toString(),
        name: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        schoolId: user.schoolId,
        avatarUrl: user.profilePhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName)}`
      },
      token
    });
  } catch (err: any) {
    console.error('Google Sign In Verification failed:', err);
    res.status(500).json({ error: 'Google SSO validation failed', details: err.message });
  }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('sgm_session');
  res.json({ message: 'Session terminated successfully' });
});

// Register / Sign Up (General onboarding endpoint)
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password, fullName, mobile, role, schoolCode } = req.body;

  if (!username || !email || !password || !fullName || !role) {
    return res.status(400).json({ error: 'Missing required registration parameters' });
  }

  try {
    // Check if username or email already exists
    const existingUser = await db.query.users.findFirst({
      where: or(eq(users.username, username), eq(users.email, email))
    });

    if (existingUser) {
      return res.status(409).json({ error: 'Username or Email is already registered' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    // Resolve school context by code
    let targetSchoolId = 'sgm-default';
    if (schoolCode) {
      const sch = await db.query.schools.findFirst({ where: eq(schools.code, schoolCode) });
      if (sch) {
        targetSchoolId = sch.id;
      }
    }

    const inserted = await db.insert(users).values({
      schoolId: targetSchoolId,
      username,
      email,
      passwordHash,
      fullName,
      mobile,
      role,
      status: 'active',
      profilePhoto: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    const newUser = inserted[0];

    // Sign session token automatically
    const token = jwt.sign({
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      fullName: newUser.fullName,
      profilePhoto: newUser.profilePhoto,
      schoolId: newUser.schoolId
    }, JWT_SECRET, { expiresIn: '7d' });

    res.cookie('sgm_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message: 'Account registered successfully',
      user: {
        id: newUser.id.toString(),
        name: newUser.fullName,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        schoolId: newUser.schoolId,
        avatarUrl: newUser.profilePhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newUser.fullName)}`
      },
      token
    });
  } catch (err: any) {
    console.error('Registration failed:', err);
    res.status(500).json({ error: 'Failed to create student/parent registration profile' });
  }
});

// Forgot Password - Mock Token generation & validation
const mockResetTokens = new Map<string, { email: string; expiresAt: number }>();

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email parameter is required' });
  }

  try {
    const user = await db.query.users.findFirst({
      where: eq(users.email, email)
    });

    if (!user) {
      // Security practice: Don't explicitly reveal that the user doesn't exist
      return res.json({ message: 'If the email exists, a password reset link has been dispatched.' });
    }

    const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expiresAt = Date.now() + 60 * 60 * 1000; // 1 hour

    mockResetTokens.set(resetToken, { email, expiresAt });

    // In a real production system, dispatch mail. Here, we return it to the caller in metadata for convenient testing
    res.json({
      message: 'If the email exists, a password reset link has been dispatched.',
      testResetToken: resetToken // For immediate UI testing without SMTP
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate reset link' });
  }
});

// Reset Password
app.post('/api/auth/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Token and New Password are required' });
  }

  const tokenData = mockResetTokens.get(token);
  if (!tokenData || Date.now() > tokenData.expiresAt) {
    return res.status(400).json({ error: 'Reset token is invalid or has expired' });
  }

  try {
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(newPassword, salt);

    await db.update(users).set({
      passwordHash,
      updatedAt: new Date()
    }).where(eq(users.email, tokenData.email));

    // Invalidate token
    mockResetTokens.delete(token);

    res.json({ message: 'Password has been updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to apply new password parameters' });
  }
});

// Change Password
app.post('/api/auth/change-password', requireAuth, async (req: AuthenticatedRequest, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new passwords are required' });
  }

  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized session' });

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId)
    });

    if (!user) {
      return res.status(404).json({ error: 'User profiles could not be resolved' });
    }

    // Verify current password
    const match = bcrypt.compareSync(currentPassword, user.passwordHash);
    if (!match) {
      return res.status(400).json({ error: 'Current password provided is incorrect' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(newPassword, salt);

    await db.update(users).set({
      passwordHash,
      updatedAt: new Date()
    }).where(eq(users.id, userId));

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update password' });
  }
});

// ----------------- ADMIN PORTAL MANAGEMENT API (RBAC SECURED) -----------------

// Fetch all users - Secured so only Super Admin and Admin can access
app.get('/api/admin/users', requireAuth, requireRole(['super_admin', 'admin']), async (req: AuthenticatedRequest, res) => {
  try {
    let conditions;
    if (req.user?.role === 'super_admin') {
      const targetSchoolId = req.query.schoolId as string;
      if (targetSchoolId) {
        conditions = eq(users.schoolId, targetSchoolId);
      }
    } else {
      const tenantSchoolId = req.user?.schoolId;
      if (!tenantSchoolId) {
        return res.status(403).json({ error: 'Tenant school association missing' });
      }
      conditions = eq(users.schoolId, tenantSchoolId);
    }

    const allUsers = await db.select({
      id: users.id,
      schoolId: users.schoolId,
      username: users.username,
      email: users.email,
      fullName: users.fullName,
      mobile: users.mobile,
      role: users.role,
      profilePhoto: users.profilePhoto,
      status: users.status,
      lastLogin: users.lastLogin,
      createdAt: users.createdAt,
    }).from(users).where(conditions);

    res.json(allUsers);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve administrative users database' });
  }
});

// Create User (Only Super Admin and Admin can do this)
app.post('/api/admin/users', requireAuth, requireRole(['super_admin', 'admin']), async (req: AuthenticatedRequest, res) => {
  const { username, email, password, fullName, mobile, role, status } = req.body;

  if (!username || !email || !password || !fullName || !role) {
    return res.status(400).json({ error: 'Missing mandatory administrative parameter inputs' });
  }

  try {
    const existing = await db.query.users.findFirst({
      where: or(eq(users.username, username), eq(users.email, email))
    });

    if (existing) {
      return res.status(409).json({ error: 'Username or Email already registered' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    // Determine school ID
    let targetSchoolId: string | null = null;
    if (req.user?.role === 'super_admin') {
      targetSchoolId = req.body.schoolId || null;
    } else {
      targetSchoolId = req.user?.schoolId || null;
      if (!targetSchoolId) {
        return res.status(403).json({ error: 'Tenant school association missing' });
      }
    }

    const inserted = await db.insert(users).values({
      schoolId: targetSchoolId,
      username,
      email,
      passwordHash,
      fullName,
      mobile,
      role,
      status: status || 'active',
      profilePhoto: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    res.json({ message: 'User created successfully', user: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Administrative creation process failed' });
  }
});

// Edit User
app.put('/api/admin/users/:id', requireAuth, requireRole(['super_admin', 'admin']), async (req: AuthenticatedRequest, res) => {
  const id = parseInt(req.params.id);
  const { fullName, mobile, role, status, email, username } = req.body;

  if (isNaN(id)) return res.status(400).json({ error: 'Invalid user ID parameter' });

  try {
    const existingUser = await db.query.users.findFirst({ where: eq(users.id, id) });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Multi-tenant check
    if (req.user?.role !== 'super_admin' && existingUser.schoolId !== req.user?.schoolId) {
      return res.status(403).json({ error: 'Forbidden: Cannot access another school\'s users' });
    }

    // Check conflicts
    if (email || username) {
      const conflict = await db.query.users.findFirst({
        where: (u, { eq, and, ne, or }) => and(
          ne(u.id, id),
          or(
            email ? eq(u.email, email) : undefined,
            username ? eq(u.username, username) : undefined
          )
        )
      });
      if (conflict) {
        return res.status(409).json({ error: 'Username or Email is already used by another account' });
      }
    }

    const updated = await db.update(users).set({
      fullName,
      mobile,
      role,
      status,
      email,
      username,
      updatedAt: new Date()
    }).where(eq(users.id, id)).returning();

    res.json({ message: 'User profile updated successfully', user: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Administrative update process failed' });
  }
});

// Toggle Active/Inactive Status
app.patch('/api/admin/users/:id/toggle', requireAuth, requireRole(['super_admin', 'admin']), async (req: AuthenticatedRequest, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const userRecord = await db.query.users.findFirst({ where: eq(users.id, id) });
    if (!userRecord) return res.status(404).json({ error: 'User not found' });

    // Multi-tenant check
    if (req.user?.role !== 'super_admin' && userRecord.schoolId !== req.user?.schoolId) {
      return res.status(403).json({ error: 'Forbidden: Access restricted to your school' });
    }

    const newStatus = userRecord.status === 'active' ? 'inactive' : 'active';
    await db.update(users).set({ status: newStatus, updatedAt: new Date() }).where(eq(users.id, id));

    res.json({ message: `User status altered to ${newStatus}`, id, status: newStatus });
  } catch (err) {
    res.status(500).json({ error: 'Failed to switch user activation status' });
  }
});

// Admin Reset Password
app.post('/api/admin/users/:id/reset-password', requireAuth, requireRole(['super_admin', 'admin']), async (req: AuthenticatedRequest, res) => {
  const id = parseInt(req.params.id);
  const { newPassword } = req.body;

  if (isNaN(id) || !newPassword) {
    return res.status(400).json({ error: 'Invalid ID or Password' });
  }

  try {
    const userRecord = await db.query.users.findFirst({ where: eq(users.id, id) });
    if (!userRecord) return res.status(404).json({ error: 'User not found' });

    // Multi-tenant check
    if (req.user?.role !== 'super_admin' && userRecord.schoolId !== req.user?.schoolId) {
      return res.status(403).json({ error: 'Forbidden: Access restricted to your school' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(newPassword, salt);

    await db.update(users).set({
      passwordHash,
      updatedAt: new Date()
    }).where(eq(users.id, id));

    res.json({ message: `Password reset successfully for ${userRecord.fullName}` });
  } catch (err) {
    res.status(500).json({ error: 'Administrative reset execution failed' });
  }
});

// Delete User
app.delete('/api/admin/users/:id', requireAuth, requireRole(['super_admin', 'admin']), async (req: AuthenticatedRequest, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const userRecord = await db.query.users.findFirst({ where: eq(users.id, id) });
    if (!userRecord) return res.status(404).json({ error: 'User not found' });

    // Multi-tenant check
    if (req.user?.role !== 'super_admin' && userRecord.schoolId !== req.user?.schoolId) {
      return res.status(403).json({ error: 'Forbidden: Access restricted to your school' });
    }

    await db.delete(users).where(eq(users.id, id));

    res.json({ message: 'User record removed successfully', id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to execute record deletion' });
  }
});

// ----------------- TENANT LEVEL ENDPOINTS (STUDENTS, TEACHERS, INVOICES, SALARIES, ETC.) -----------------

// Helper to get school id for current request context
function getRequestSchoolId(req: AuthenticatedRequest, res: express.Response): string | null {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized: Session missing or invalid' });
    return null;
  }

  // Super Admin can request data from a specific school via query params or headers
  if (req.user.role === 'super_admin') {
    const querySchoolId = (req.query.schoolId as string) || (req.headers['x-school-id'] as string);
    if (querySchoolId) {
      return querySchoolId;
    }
  }

  const schoolId = req.user.schoolId;
  if (!schoolId) {
    res.status(403).json({ error: 'Tenant school association missing' });
    return null;
  }
  return schoolId;
}

// Helper to generate a random or structured unique ID
function generateId(prefix: string) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// 1. GET Current School Details
app.get('/api/school/settings', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const school = await db.query.schools.findFirst({ where: eq(schools.id, schoolId) });
    if (!school) {
      return res.status(404).json({ error: 'School not found' });
    }
    res.json(school);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve school settings' });
  }
});

// Update Current School Details
app.put('/api/school/settings', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const {
    name,
    logo,
    address,
    city,
    state,
    country,
    phone,
    email,
    website,
    themePrimary,
    themeSecondary,
    principalName,
    academicSession,
    currency,
    timezone,
    language,
    schoolBoard,
    schoolRegNo
  } = req.body;

  try {
    const updated = await db.update(schools).set({
      name,
      logo,
      address,
      city,
      state,
      country,
      phone,
      email,
      website,
      themePrimary,
      themeSecondary,
      principalName,
      academicSession: academicSession || '2026-2027',
      currency: currency || 'INR',
      timezone: timezone || 'Asia/Kolkata',
      language: language || 'English',
      schoolBoard: schoolBoard || 'CBSE',
      schoolRegNo,
      updatedAt: new Date()
    }).where(eq(schools.id, schoolId)).returning();

    res.json({ message: 'School settings updated successfully', school: updated[0] });
  } catch (err: any) {
    console.error('Failed to update school settings:', err);
    res.status(500).json({ error: 'Failed to update school settings: ' + err.message });
  }
});

// 2. STUDENTS API
app.get('/api/students', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const data = await db.select().from(students).where(eq(students.schoolId, schoolId));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

app.post('/api/students', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'receptionist']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { name, rollNo, gradeClass, email, phone, parentName, parentPhone, status, feeStatus, registrationDate, gender, address } = req.body;
  const id = generateId('STU');

  try {
    const inserted = await db.insert(students).values({
      id,
      schoolId,
      name,
      rollNo,
      gradeClass,
      email,
      phone,
      parentName,
      parentPhone,
      status: status || 'active',
      feeStatus: feeStatus || 'pending',
      registrationDate: registrationDate || new Date().toISOString().split('T')[0],
      gender,
      address
    }).returning();

    res.json({ message: 'Student registered successfully', student: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create student' });
  }
});

app.put('/api/students/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'receptionist']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { name, rollNo, gradeClass, email, phone, parentName, parentPhone, status, feeStatus, registrationDate, gender, address } = req.body;

  try {
    const updated = await db.update(students).set({
      name,
      rollNo,
      gradeClass,
      email,
      phone,
      parentName,
      parentPhone,
      status,
      feeStatus,
      registrationDate,
      gender,
      address
    }).where(and(eq(students.id, req.params.id), eq(students.schoolId, schoolId))).returning();

    if (updated.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student details updated', student: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update student' });
  }
});

app.delete('/api/students/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const deleted = await db.delete(students).where(and(eq(students.id, req.params.id), eq(students.schoolId, schoolId))).returning();
    if (deleted.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student removed successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete student' });
  }
});

// 3. TEACHERS API
app.get('/api/teachers', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const data = await db.select().from(teachers).where(eq(teachers.schoolId, schoolId));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch teachers' });
  }
});

app.post('/api/teachers', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { name, subject, email, phone, designation, status, joiningDate, qualification, baseSalary } = req.body;
  const id = generateId('TCH');

  try {
    const inserted = await db.insert(teachers).values({
      id,
      schoolId,
      name,
      subject,
      email,
      phone,
      designation,
      status: status || 'active',
      joiningDate: joiningDate || new Date().toISOString().split('T')[0],
      qualification,
      baseSalary: baseSalary ? parseFloat(baseSalary) : null
    }).returning();

    res.json({ message: 'Teacher hired successfully', teacher: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add teacher' });
  }
});

app.put('/api/teachers/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { name, subject, email, phone, designation, status, joiningDate, qualification, baseSalary } = req.body;

  try {
    const updated = await db.update(teachers).set({
      name,
      subject,
      email,
      phone,
      designation,
      status,
      joiningDate,
      qualification,
      baseSalary: baseSalary ? parseFloat(baseSalary) : null
    }).where(and(eq(teachers.id, req.params.id), eq(teachers.schoolId, schoolId))).returning();

    if (updated.length === 0) return res.status(404).json({ error: 'Teacher not found' });
    res.json({ message: 'Teacher profile updated', teacher: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update teacher' });
  }
});

app.delete('/api/teachers/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const deleted = await db.delete(teachers).where(and(eq(teachers.id, req.params.id), eq(teachers.schoolId, schoolId))).returning();
    if (deleted.length === 0) return res.status(404).json({ error: 'Teacher not found' });
    res.json({ message: 'Teacher record removed', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete teacher' });
  }
});

// 4. FEES (INVOICES) API
app.get('/api/fees', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const data = await db.select().from(feeInvoices).where(eq(feeInvoices.schoolId, schoolId));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

app.post('/api/fees', requireAuth, requireRole(['super_admin', 'admin', 'accountant']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { invoiceNo, studentId, studentName, gradeClass, amount, dueDate, status, paidDate, paymentMethod } = req.body;
  const id = generateId('INV');

  try {
    const inserted = await db.insert(feeInvoices).values({
      id,
      schoolId,
      invoiceNo,
      studentId,
      studentName,
      gradeClass,
      amount: parseFloat(amount),
      dueDate,
      status: status || 'pending',
      paidDate,
      paymentMethod
    }).returning();

    res.json({ message: 'Fee invoice created successfully', invoice: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create fee invoice' });
  }
});

app.put('/api/fees/:id', requireAuth, requireRole(['super_admin', 'admin', 'accountant']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { invoiceNo, studentId, studentName, gradeClass, amount, dueDate, status, paidDate, paymentMethod } = req.body;

  try {
    const updated = await db.update(feeInvoices).set({
      invoiceNo,
      studentId,
      studentName,
      gradeClass,
      amount: parseFloat(amount),
      dueDate,
      status,
      paidDate,
      paymentMethod
    }).where(and(eq(feeInvoices.id, req.params.id), eq(feeInvoices.schoolId, schoolId))).returning();

    if (updated.length === 0) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ message: 'Invoice updated', invoice: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update invoice' });
  }
});

app.delete('/api/fees/:id', requireAuth, requireRole(['super_admin', 'admin', 'accountant']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const deleted = await db.delete(feeInvoices).where(and(eq(feeInvoices.id, req.params.id), eq(feeInvoices.schoolId, schoolId))).returning();
    if (deleted.length === 0) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ message: 'Invoice removed', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete invoice' });
  }
});

// 5. SALARY SLIPS API
app.get('/api/salary-slips', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const data = await db.select().from(salarySlips).where(eq(salarySlips.schoolId, schoolId));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch salary slips' });
  }
});

app.post('/api/salary-slips', requireAuth, requireRole(['super_admin', 'admin', 'accountant']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { slipNo, teacherId, teacherName, baseSalary, allowances, deductions, netSalary, payMonth, status, paidDate, paymentMethod } = req.body;
  const id = generateId('SLP');

  try {
    const inserted = await db.insert(salarySlips).values({
      id,
      schoolId,
      slipNo,
      teacherId,
      teacherName,
      baseSalary: parseFloat(baseSalary),
      allowances: parseFloat(allowances || 0),
      deductions: parseFloat(deductions || 0),
      netSalary: parseFloat(netSalary),
      payMonth,
      status: status || 'pending',
      paidDate,
      paymentMethod
    }).returning();

    res.json({ message: 'Salary slip generated', salarySlip: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create salary slip' });
  }
});

app.put('/api/salary-slips/:id', requireAuth, requireRole(['super_admin', 'admin', 'accountant']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { slipNo, teacherId, teacherName, baseSalary, allowances, deductions, netSalary, payMonth, status, paidDate, paymentMethod } = req.body;

  try {
    const updated = await db.update(salarySlips).set({
      slipNo,
      teacherId,
      teacherName,
      baseSalary: parseFloat(baseSalary),
      allowances: parseFloat(allowances || 0),
      deductions: parseFloat(deductions || 0),
      netSalary: parseFloat(netSalary),
      payMonth,
      status,
      paidDate,
      paymentMethod
    }).where(and(eq(salarySlips.id, req.params.id), eq(salarySlips.schoolId, schoolId))).returning();

    if (updated.length === 0) return res.status(404).json({ error: 'Salary slip not found' });
    res.json({ message: 'Salary slip updated', salarySlip: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update salary slip' });
  }
});

app.delete('/api/salary-slips/:id', requireAuth, requireRole(['super_admin', 'admin', 'accountant']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const deleted = await db.delete(salarySlips).where(and(eq(salarySlips.id, req.params.id), eq(salarySlips.schoolId, schoolId))).returning();
    if (deleted.length === 0) return res.status(404).json({ error: 'Salary slip not found' });
    res.json({ message: 'Salary slip deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete salary slip' });
  }
});

// 6. ATTENDANCE API
app.get('/api/attendance', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const data = await db.select().from(attendanceRecords).where(eq(attendanceRecords.schoolId, schoolId));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch attendance' });
  }
});

app.post('/api/attendance', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'teacher']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { date, studentId, studentName, gradeClass, status } = req.body;
  const id = generateId('ATT');

  try {
    const existing = await db.select().from(attendanceRecords).where(
      and(
        eq(attendanceRecords.schoolId, schoolId),
        eq(attendanceRecords.date, date),
        eq(attendanceRecords.studentId, studentId)
      )
    ).limit(1);

    if (existing.length > 0) {
      const updated = await db.update(attendanceRecords).set({
        status,
        studentName,
        gradeClass
      }).where(eq(attendanceRecords.id, existing[0].id)).returning();
      return res.json({ message: 'Attendance marked updated', record: updated[0] });
    }

    const inserted = await db.insert(attendanceRecords).values({
      id,
      schoolId,
      date,
      studentId,
      studentName,
      gradeClass,
      status
    }).returning();

    res.json({ message: 'Attendance marked successfully', record: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark attendance' });
  }
});

app.delete('/api/attendance/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'teacher']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const deleted = await db.delete(attendanceRecords).where(and(eq(attendanceRecords.id, req.params.id), eq(attendanceRecords.schoolId, schoolId))).returning();
    if (deleted.length === 0) return res.status(404).json({ error: 'Attendance record not found' });
    res.json({ message: 'Attendance record deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete attendance' });
  }
});

// 7. EXAMS (GRADING) API
app.get('/api/exams', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const data = await db.select().from(examResults).where(eq(examResults.schoolId, schoolId));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch exam results' });
  }
});

app.post('/api/exams', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'teacher']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { studentId, studentName, gradeClass, examType, subject, marksObtained, maxMarks, grade } = req.body;
  const id = generateId('EXM');

  try {
    const inserted = await db.insert(examResults).values({
      id,
      schoolId,
      studentId,
      studentName,
      gradeClass,
      examType,
      subject,
      marksObtained: parseInt(marksObtained),
      maxMarks: parseInt(maxMarks),
      grade
    }).returning();

    res.json({ message: 'Exam result recorded', result: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to insert exam result' });
  }
});

app.put('/api/exams/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'teacher']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { studentId, studentName, gradeClass, examType, subject, marksObtained, maxMarks, grade } = req.body;

  try {
    const updated = await db.update(examResults).set({
      studentId,
      studentName,
      gradeClass,
      examType,
      subject,
      marksObtained: parseInt(marksObtained),
      maxMarks: parseInt(maxMarks),
      grade
    }).where(and(eq(examResults.id, req.params.id), eq(examResults.schoolId, schoolId))).returning();

    if (updated.length === 0) return res.status(404).json({ error: 'Result not found' });
    res.json({ message: 'Exam result updated', result: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update exam result' });
  }
});

app.delete('/api/exams/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'teacher']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const deleted = await db.delete(examResults).where(and(eq(examResults.id, req.params.id), eq(examResults.schoolId, schoolId))).returning();
    if (deleted.length === 0) return res.status(404).json({ error: 'Result not found' });
    res.json({ message: 'Exam result removed', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete exam result' });
  }
});

// 8. TIMETABLE API
app.get('/api/timetable', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const data = await db.select().from(timetableEntries).where(eq(timetableEntries.schoolId, schoolId));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch timetable' });
  }
});

app.post('/api/timetable', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { day, period, time, subject, teacherName, room, gradeClass } = req.body;
  const id = generateId('TTB');

  try {
    const inserted = await db.insert(timetableEntries).values({
      id,
      schoolId,
      day,
      period: parseInt(period),
      time,
      subject,
      teacherName,
      room,
      gradeClass
    }).returning();

    res.json({ message: 'Timetable period scheduled', entry: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create timetable entry' });
  }
});

app.put('/api/timetable/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { day, period, time, subject, teacherName, room, gradeClass } = req.body;

  try {
    const updated = await db.update(timetableEntries).set({
      day,
      period: parseInt(period),
      time,
      subject,
      teacherName,
      room,
      gradeClass
    }).where(and(eq(timetableEntries.id, req.params.id), eq(timetableEntries.schoolId, schoolId))).returning();

    if (updated.length === 0) return res.status(404).json({ error: 'Timetable entry not found' });
    res.json({ message: 'Timetable entry updated', entry: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update timetable entry' });
  }
});

app.delete('/api/timetable/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const deleted = await db.delete(timetableEntries).where(and(eq(timetableEntries.id, req.params.id), eq(timetableEntries.schoolId, schoolId))).returning();
    if (deleted.length === 0) return res.status(404).json({ error: 'Entry not found' });
    res.json({ message: 'Timetable period removed', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete timetable entry' });
  }
});

// 9. ANNOUNCEMENTS API
app.get('/api/announcements', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const data = await db.select().from(announcements).where(eq(announcements.schoolId, schoolId));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

app.post('/api/announcements', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'teacher']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { title, content, date, category, targetAudience, senderName } = req.body;
  const id = generateId('ANC');

  try {
    const inserted = await db.insert(announcements).values({
      id,
      schoolId,
      title,
      content,
      date: date || new Date().toISOString().split('T')[0],
      category,
      targetAudience,
      senderName: senderName || req.user?.fullName || 'Administration'
    }).returning();

    res.json({ message: 'Announcement published successfully', announcement: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to publish announcement' });
  }
});

app.put('/api/announcements/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'teacher']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { title, content, date, category, targetAudience, senderName } = req.body;

  try {
    const updated = await db.update(announcements).set({
      title,
      content,
      date,
      category,
      targetAudience,
      senderName
    }).where(and(eq(announcements.id, req.params.id), eq(announcements.schoolId, schoolId))).returning();

    if (updated.length === 0) return res.status(404).json({ error: 'Announcement not found' });
    res.json({ message: 'Announcement updated', announcement: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update announcement' });
  }
});

app.delete('/api/announcements/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal', 'teacher']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const deleted = await db.delete(announcements).where(and(eq(announcements.id, req.params.id), eq(announcements.schoolId, schoolId))).returning();
    if (deleted.length === 0) return res.status(404).json({ error: 'Announcement not found' });
    res.json({ message: 'Announcement deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete announcement' });
  }
});

// ----------------- FEE STRUCTURE MANAGEMENT API ROUTES (MULTI-TENANT) -----------------

// 1. GET Fee Categories (Auto-seed defaults if empty for school)
app.get('/api/fees/categories', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    let list = await db.select().from(feeCategories).where(eq(feeCategories.schoolId, schoolId));
    
    if (list.length === 0) {
      // Auto-populate system baseline categories
      const defaultCats = [
        { name: 'Admission Fee', description: 'One-time admission charge' },
        { name: 'Tuition Fee', description: 'Regular academic tuition fee' },
        { name: 'Annual Fee', description: 'Yearly institutional maintenance fee' },
        { name: 'Examination Fee', description: 'Term exams and assessment charges' },
        { name: 'Computer Fee', description: 'IT lab and device access fee' },
        { name: 'Smart Class Fee', description: 'Digital classrooms support fee' },
        { name: 'Library Fee', description: 'Library card and reading services' },
        { name: 'Laboratory Fee', description: 'Science lab equipment & materials' },
        { name: 'Sports Fee', description: 'Physical education & tournament charges' },
        { name: 'Transport Fee', description: 'School bus commute charges' },
        { name: 'Hostel Fee', description: 'Boarding and lodging charges' },
        { name: 'Miscellaneous Fee', description: 'Other miscellaneous activities' }
      ];

      const seedData = defaultCats.map((cat, idx) => ({
        id: `CAT-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}-${idx}`,
        schoolId,
        name: cat.name,
        isSystem: 'true',
        description: cat.description,
        createdAt: new Date()
      }));

      await db.insert(feeCategories).values(seedData);
      list = await db.select().from(feeCategories).where(eq(feeCategories.schoolId, schoolId));
    }

    res.json(list);
  } catch (err: any) {
    console.error('Failed to retrieve fee categories:', err);
    res.status(500).json({ error: 'Failed to retrieve fee categories' });
  }
});

// Create Custom Category
app.post('/api/fees/categories', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Category name is required' });

  try {
    const id = `CAT-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}`;
    const inserted = await db.insert(feeCategories).values({
      id,
      schoolId,
      name,
      isSystem: 'false',
      description,
      createdAt: new Date()
    }).returning();

    res.json({ message: 'Custom category created successfully', category: inserted[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create fee category' });
  }
});

// Edit Category
app.put('/api/fees/categories/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { name, description } = req.body;

  try {
    const updated = await db.update(feeCategories).set({
      name,
      description
    }).where(and(eq(feeCategories.id, req.params.id), eq(feeCategories.schoolId, schoolId))).returning();

    if (updated.length === 0) return res.status(404).json({ error: 'Category not found' });
    res.json({ message: 'Category details updated successfully', category: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// Delete Category
app.delete('/api/fees/categories/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    // Prevent deletion if category is in use inside active fee structures
    const inUse = await db.select().from(feeStructureItems).where(
      and(eq(feeStructureItems.feeCategoryId, req.params.id), eq(feeStructureItems.schoolId, schoolId))
    ).limit(1);

    if (inUse.length > 0) {
      return res.status(400).json({ error: 'Cannot delete category: It is currently active in school fee structures' });
    }

    const deleted = await db.delete(feeCategories).where(
      and(eq(feeCategories.id, req.params.id), eq(feeCategories.schoolId, schoolId))
    ).returning();

    if (deleted.length === 0) return res.status(404).json({ error: 'Category not found' });
    res.json({ message: 'Category deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// 2. GET Fee Structures
app.get('/api/fees/structures', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const structs = await db.select().from(feeStructures).where(eq(feeStructures.schoolId, schoolId));
    const items = await db.select().from(feeStructureItems).where(eq(feeStructureItems.schoolId, schoolId));

    const enriched = structs.map(s => ({
      ...s,
      items: items.filter(item => item.feeStructureId === s.id)
    }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve fee structures' });
  }
});

// Create Fee Structure
app.post('/api/fees/structures', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { name, academicSession, gradeClass, section, status, items } = req.body;
  if (!name || !academicSession || !gradeClass) {
    return res.status(400).json({ error: 'Name, Academic Session, and Class are required' });
  }

  try {
    const structId = `STR-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}`;
    const [insertedStruct] = await db.insert(feeStructures).values({
      id: structId,
      schoolId,
      name,
      academicSession,
      gradeClass,
      section: section || null,
      status: status || 'active',
      createdAt: new Date()
    }).returning();

    const structureItems: any[] = [];
    if (items && Array.isArray(items)) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const itemId = `ITEM-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}-${i}`;
        const [insertedItem] = await db.insert(feeStructureItems).values({
          id: itemId,
          schoolId,
          feeStructureId: structId,
          feeCategoryId: item.feeCategoryId,
          amount: parseFloat(item.amount || 0),
          schedule: item.schedule || 'monthly',
          dueDate: item.dueDate || null,
          createdAt: new Date()
        }).returning();
        structureItems.push(insertedItem);
      }
    }

    res.json({
      message: 'Fee structure created successfully',
      structure: {
        ...insertedStruct,
        items: structureItems
      }
    });
  } catch (err: any) {
    console.error('Failed to create fee structure:', err);
    res.status(500).json({ error: 'Failed to create fee structure' });
  }
});

// Edit Fee Structure & Record History Log
app.put('/api/fees/structures/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { name, academicSession, gradeClass, section, status, items, updateExistingInvoices } = req.body;
  const structId = req.params.id;

  try {
    // 1. Fetch current items to compare old vs new amounts for edit log
    const oldItems = await db.select().from(feeStructureItems).where(eq(feeStructureItems.feeStructureId, structId));
    const categories = await db.select().from(feeCategories).where(eq(feeCategories.schoolId, schoolId));

    // 2. Update parent structure details
    const [updatedStruct] = await db.update(feeStructures).set({
      name,
      academicSession,
      gradeClass,
      section: section || null,
      status: status || 'active'
    }).where(and(eq(feeStructures.id, structId), eq(feeStructures.schoolId, schoolId))).returning();

    if (!updatedStruct) return res.status(404).json({ error: 'Fee structure not found' });

    // 3. Compare and log edits to history
    if (items && Array.isArray(items)) {
      for (const item of items) {
        const oldMatch = oldItems.find(oi => oi.feeCategoryId === item.feeCategoryId);
        const catMatch = categories.find(c => c.id === item.feeCategoryId);
        const catName = catMatch ? catMatch.name : 'Unknown Fee';

        const oldAmount = oldMatch ? oldMatch.amount : 0;
        const newAmount = parseFloat(item.amount || 0);

        if (!oldMatch || oldAmount !== newAmount) {
          await db.insert(feeEditHistory).values({
            id: `FEH-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            schoolId,
            feeStructureId: structId,
            itemName: catName,
            oldAmount,
            newAmount,
            editedBy: req.user?.fullName || 'Administrator',
            createdAt: new Date()
          });
        }
      }

      // 4. Clean out old items and write new ones
      await db.delete(feeStructureItems).where(eq(feeStructureItems.feeStructureId, structId));

      const structureItems: any[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const itemId = `ITEM-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}-${i}`;
        const [insertedItem] = await db.insert(feeStructureItems).values({
          id: itemId,
          schoolId,
          feeStructureId: structId,
          feeCategoryId: item.feeCategoryId,
          amount: parseFloat(item.amount || 0),
          schedule: item.schedule || 'monthly',
          dueDate: item.dueDate || null,
          createdAt: new Date()
        }).returning();
        structureItems.push(insertedItem);
      }

      // 5. If chosen, search and update existing pending invoices for students currently assigned this fee structure
      if (updateExistingInvoices) {
        const assignments = await db.select().from(studentFeeAssignments).where(
          and(eq(studentFeeAssignments.feeStructureId, structId), eq(studentFeeAssignments.schoolId, schoolId))
        );
        const studentIds = assignments.map(a => a.studentId);

        if (studentIds.length > 0) {
          // Fetch pending invoices for those students
          const pendingInvoices = await db.select().from(feeInvoices).where(
            and(
              eq(feeInvoices.schoolId, schoolId),
              eq(feeInvoices.status, 'pending')
            )
          );

          // We'll update amounts for those that match the student assignments
          for (const inv of pendingInvoices) {
            const assignment = assignments.find(a => a.studentId === inv.studentId);
            if (assignment) {
              // Recalculate based on matching items. Find the matching item by comparing name substrings
              const matchedItem = items.find(item => {
                const cat = categories.find(c => c.id === item.feeCategoryId);
                return cat && inv.invoiceNo.toLowerCase().includes(cat.name.toLowerCase());
              });

              if (matchedItem) {
                const baseAmt = parseFloat(matchedItem.amount);
                let finalAmt = baseAmt;
                const distType = assignment.discountType;
                const distVal = assignment.discountValue || 0;

                if (distType === 'percentage' || distType === 'scholarship') {
                  finalAmt = baseAmt * (1 - distVal / 100);
                } else if (distType === 'fixed' || distType === 'sibling') {
                  finalAmt = Math.max(0, baseAmt - distVal);
                }

                await db.update(feeInvoices).set({ amount: finalAmt }).where(eq(feeInvoices.id, inv.id));
              }
            }
          }
        }
      }

      return res.json({
        message: 'Fee structure updated successfully',
        structure: {
          ...updatedStruct,
          items: structureItems
        }
      });
    }

    res.json({ message: 'Fee structure updated', structure: updatedStruct });
  } catch (err) {
    console.error('Failed to edit fee structure:', err);
    res.status(500).json({ error: 'Failed to edit fee structure' });
  }
});

// Duplicate Fee Structure
app.post('/api/fees/structures/:id/duplicate', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const src = await db.query.feeStructures.findFirst({
      where: and(eq(feeStructures.id, req.params.id), eq(feeStructures.schoolId, schoolId))
    });

    if (!src) return res.status(404).json({ error: 'Source structure not found' });

    const srcItems = await db.select().from(feeStructureItems).where(eq(feeStructureItems.feeStructureId, src.id));

    const structId = `STR-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}`;
    const [duplicated] = await db.insert(feeStructures).values({
      id: structId,
      schoolId,
      name: `Copy of ${src.name}`,
      academicSession: src.academicSession,
      gradeClass: src.gradeClass,
      section: src.section,
      status: 'active',
      createdAt: new Date()
    }).returning();

    const structureItems: any[] = [];
    for (let i = 0; i < srcItems.length; i++) {
      const item = srcItems[i];
      const itemId = `ITEM-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}-${i}`;
      const [insertedItem] = await db.insert(feeStructureItems).values({
        id: itemId,
        schoolId,
        feeStructureId: structId,
        feeCategoryId: item.feeCategoryId,
        amount: item.amount,
        schedule: item.schedule,
        dueDate: item.dueDate,
        createdAt: new Date()
      }).returning();
      structureItems.push(insertedItem);
    }

    res.json({
      message: 'Fee structure duplicated successfully',
      structure: {
        ...duplicated,
        items: structureItems
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to duplicate fee structure' });
  }
});

// Toggle Status
app.patch('/api/fees/structures/:id/toggle', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const struct = await db.query.feeStructures.findFirst({
      where: and(eq(feeStructures.id, req.params.id), eq(feeStructures.schoolId, schoolId))
    });

    if (!struct) return res.status(404).json({ error: 'Fee structure not found' });

    const newStatus = struct.status === 'active' ? 'inactive' : 'active';
    await db.update(feeStructures).set({ status: newStatus }).where(eq(feeStructures.id, struct.id));

    res.json({ message: `Structure status toggled to ${newStatus}`, id: struct.id, status: newStatus });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle fee structure status' });
  }
});

// Delete Fee Structure
app.delete('/api/fees/structures/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const structId = req.params.id;

    // Remove child items & assignments
    await db.delete(feeStructureItems).where(eq(feeStructureItems.feeStructureId, structId));
    await db.delete(studentFeeAssignments).where(eq(studentFeeAssignments.feeStructureId, structId));

    const deleted = await db.delete(feeStructures).where(
      and(eq(feeStructures.id, structId), eq(feeStructures.schoolId, schoolId))
    ).returning();

    if (deleted.length === 0) return res.status(404).json({ error: 'Fee structure not found' });
    res.json({ message: 'Fee structure deleted successfully', id: structId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete fee structure' });
  }
});

// 3. GET Student Fee Assignments
app.get('/api/fees/assignments', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const assignmentsList = await db.select().from(studentFeeAssignments).where(eq(studentFeeAssignments.schoolId, schoolId));
    res.json(assignmentsList);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve student fee assignments' });
  }
});

// Assign Fee Structure to Students (Auto-generate unpaid invoices)
app.post('/api/fees/assignments', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  const { targetType, studentId, gradeClass, feeStructureId, discountType, discountValue } = req.body;

  if (!feeStructureId) return res.status(400).json({ error: 'Fee structure ID is required' });

  try {
    // 1. Fetch targeted students
    let targetStudents: any[] = [];
    if (targetType === 'individual') {
      if (!studentId) return res.status(400).json({ error: 'Student selection is required' });
      targetStudents = await db.select().from(students).where(
        and(eq(students.id, studentId), eq(students.schoolId, schoolId))
      );
    } else if (targetType === 'class' || targetType === 'section') {
      if (!gradeClass) return res.status(400).json({ error: 'Grade Class selection is required' });
      targetStudents = await db.select().from(students).where(
        and(eq(students.gradeClass, gradeClass), eq(students.schoolId, schoolId))
      );
    }

    if (targetStudents.length === 0) {
      return res.status(404).json({ error: 'No matching students found for assignment' });
    }

    // 2. Fetch structural items to generate invoices
    const structureItems = await db.select().from(feeStructureItems).where(eq(feeStructureItems.feeStructureId, feeStructureId));
    const categories = await db.select().from(feeCategories).where(eq(feeCategories.schoolId, schoolId));

    const assignmentsCreated: any[] = [];
    const invoicesCreated: any[] = [];

    for (const student of targetStudents) {
      // Avoid duplicate assignments
      const existing = await db.select().from(studentFeeAssignments).where(
        and(
          eq(studentFeeAssignments.studentId, student.id),
          eq(studentFeeAssignments.feeStructureId, feeStructureId),
          eq(studentFeeAssignments.schoolId, schoolId)
        )
      ).limit(1);

      if (existing.length > 0) continue;

      // Create Assignment record
      const assignId = `SFA-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const [insertedAssign] = await db.insert(studentFeeAssignments).values({
        id: assignId,
        schoolId,
        studentId: student.id,
        feeStructureId,
        discountType: discountType || null,
        discountValue: parseFloat(String(discountValue || '0')),
        createdAt: new Date()
      }).returning();
      assignmentsCreated.push(insertedAssign);

      // Auto-generate pending invoices for this student based on structure items
      for (const item of structureItems) {
        const cat = categories.find(c => c.id === item.feeCategoryId);
        const feeName = cat ? cat.name : 'Institutional Fee';

        // Apply discount math
        const baseAmt = parseFloat(String(item.amount));
        let finalAmt = baseAmt;
        const distVal = parseFloat(String(discountValue || '0'));

        if (discountType === 'percentage' || discountType === 'scholarship') {
          finalAmt = baseAmt * (1 - distVal / 100);
        } else if (discountType === 'fixed' || discountType === 'sibling') {
          finalAmt = Math.max(0, baseAmt - distVal);
        }

        const invoiceId = `INV-${schoolId.substring(0, 4).toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
        const invoiceNumber = `INV-${10000 + Math.floor(Math.random() * 90000)}`;

        const [insertedInvoice] = await db.insert(feeInvoices).values({
          id: invoiceId,
          schoolId,
          invoiceNo: invoiceNumber,
          studentId: student.id,
          studentName: student.name,
          gradeClass: student.gradeClass,
          amount: finalAmt,
          dueDate: item.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'pending',
          createdAt: new Date()
        }).returning();

        invoicesCreated.push(insertedInvoice);
      }
    }

    res.json({
      message: `Fee structure assigned successfully. Generated ${invoicesCreated.length} unpaid billing invoice records for ${targetStudents.length} students.`,
      assignments: assignmentsCreated,
      invoicesCount: invoicesCreated.length
    });
  } catch (err: any) {
    console.error('Failed to assign fee structure:', err);
    res.status(500).json({ error: 'Failed to assign fee structure' });
  }
});

// Delete Student Fee Assignment
app.delete('/api/fees/assignments/:id', requireAuth, requireRole(['super_admin', 'admin', 'principal']), async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const deleted = await db.delete(studentFeeAssignments).where(
      and(eq(studentFeeAssignments.id, req.params.id), eq(studentFeeAssignments.schoolId, schoolId))
    ).returning();

    if (deleted.length === 0) return res.status(404).json({ error: 'Assignment not found' });
    res.json({ message: 'Fee assignment removed successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete fee assignment' });
  }
});

// 4. GET Fee Edit History Log
app.get('/api/fees/history', requireAuth, async (req: AuthenticatedRequest, res) => {
  const schoolId = getRequestSchoolId(req, res);
  if (!schoolId) return;

  try {
    const logs = await db.select().from(feeEditHistory).where(eq(feeEditHistory.schoolId, schoolId)).orderBy(desc(feeEditHistory.createdAt));
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve fee structure editing history log' });
  }
});

// ----------------- SUPER ADMIN ONLY MULTI-TENANCY SAAS APIS -----------------

// 1. Fetch All Schools
app.get('/api/superadmin/schools', requireAuth, requireRole(['super_admin']), async (req, res) => {
  try {
    const list = await db.select().from(schools).orderBy(desc(schools.createdAt));
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch schools' });
  }
});

// 2. Create a New School & Admin Account (Onboarding flow)
app.post('/api/superadmin/schools', requireAuth, requireRole(['super_admin']), async (req, res) => {
  const { 
    name, 
    code, 
    subdomain, 
    logo, 
    address, 
    city, 
    state, 
    country, 
    phone, 
    email, 
    website,
    subscriptionPlan,
    subscriptionEnd,
    adminFullName,
    adminUsername,
    adminEmail,
    adminPassword
  } = req.body;

  if (!name || !code || !adminFullName || !adminUsername || !adminEmail || !adminPassword) {
    return res.status(400).json({ error: 'Missing necessary school registration or admin user properties' });
  }

  try {
    // Check school code unique
    const existingSch = await db.query.schools.findFirst({ where: eq(schools.code, code) });
    if (existingSch) {
      return res.status(409).json({ error: `School with code "${code}" already exists` });
    }

    // Check user unique
    const existingUser = await db.query.users.findFirst({ 
      where: or(eq(users.username, adminUsername), eq(users.email, adminEmail))
    });
    if (existingUser) {
      return res.status(409).json({ error: 'Super Admin: User Account details already exist' });
    }

    const newSchoolId = `sch-${Math.floor(100000 + Math.random() * 900000)}`;

    // A. Insert School
    const schoolInserted = await db.insert(schools).values({
      id: newSchoolId,
      name,
      code,
      subdomain: subdomain || name.toLowerCase().replace(/[^a-z0-9]/g, ''),
      logo: logo || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
      address,
      city,
      state,
      country,
      phone,
      email,
      website,
      status: 'active',
      subscriptionPlan: subscriptionPlan || 'basic',
      subscriptionEnd: subscriptionEnd ? new Date(subscriptionEnd) : null,
    }).returning();

    // B. Insert Admin User for the School
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(adminPassword, salt);

    const adminInserted = await db.insert(users).values({
      schoolId: newSchoolId,
      username: adminUsername,
      email: adminEmail,
      passwordHash,
      fullName: adminFullName,
      role: 'admin',
      status: 'active',
      profilePhoto: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(adminFullName)}`,
    }).returning();

    // C. Create Default announcements to seed the school
    await db.insert(announcements).values({
      id: generateId('ANC'),
      schoolId: newSchoolId,
      title: 'Welcome to our New School Portal!',
      content: `Welcome to the multi-tenant SaaS workspace for ${name}. Your administrator account has been successfully provisioned.`,
      date: new Date().toISOString().split('T')[0],
      category: 'general',
      targetAudience: 'all',
      senderName: 'System'
    });

    res.json({ 
      message: 'Multi-tenant school and administrator registered successfully!', 
      school: schoolInserted[0],
      admin: {
        id: adminInserted[0].id,
        fullName: adminInserted[0].fullName,
        username: adminInserted[0].username,
        email: adminInserted[0].email,
      }
    });
  } catch (err: any) {
    console.error('Super Admin school creation error:', err);
    res.status(500).json({ error: 'Failed to provision school workspace tenant' });
  }
});

// 3. Edit School Details
app.put('/api/superadmin/schools/:id', requireAuth, requireRole(['super_admin']), async (req, res) => {
  const { name, code, subdomain, logo, address, city, state, country, phone, email, website, status, subscriptionPlan, subscriptionEnd } = req.body;

  try {
    const updated = await db.update(schools).set({
      name,
      code,
      subdomain,
      logo,
      address,
      city,
      state,
      country,
      phone,
      email,
      website,
      status,
      subscriptionPlan,
      subscriptionEnd: subscriptionEnd ? new Date(subscriptionEnd) : null,
      updatedAt: new Date()
    }).where(eq(schools.id, req.params.id)).returning();

    if (updated.length === 0) return res.status(404).json({ error: 'School not found' });
    res.json({ message: 'School details updated successfully', school: updated[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update school details' });
  }
});

// 4. Delete School
app.delete('/api/superadmin/schools/:id', requireAuth, requireRole(['super_admin']), async (req, res) => {
  try {
    const deleted = await db.delete(schools).where(eq(schools.id, req.params.id)).returning();
    if (deleted.length === 0) return res.status(404).json({ error: 'School not found' });
    
    // Purge associated tenant data
    await db.delete(students).where(eq(students.schoolId, req.params.id));
    await db.delete(teachers).where(eq(teachers.schoolId, req.params.id));
    await db.delete(feeInvoices).where(eq(feeInvoices.schoolId, req.params.id));
    await db.delete(salarySlips).where(eq(salarySlips.schoolId, req.params.id));
    await db.delete(attendanceRecords).where(eq(attendanceRecords.schoolId, req.params.id));
    await db.delete(timetableEntries).where(eq(timetableEntries.schoolId, req.params.id));
    await db.delete(examResults).where(eq(examResults.schoolId, req.params.id));
    await db.delete(announcements).where(eq(announcements.schoolId, req.params.id));
    await db.delete(users).where(eq(users.schoolId, req.params.id));

    res.json({ message: 'School and all associated tenant workspace data purged successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete school and purges' });
  }
});

// 5. SaaS Platform Level Reports & Analytics for Super Admin Dashboard
app.get('/api/superadmin/stats', requireAuth, requireRole(['super_admin']), async (req, res) => {
  try {
    // 6. Verify database connection before fetching configuration / stats
    try {
      await db.select({ id: schools.id }).from(schools).limit(1);
    } catch (dbErr: any) {
      console.error('Database connection verification failed in /api/superadmin/stats:', dbErr);
      return res.status(500).json({ error: 'Database connection failed. Please verify environment SQL configurations.' });
    }

    // 7. If the database is empty, seed default data automatically
    const schoolCheck = await db.select({ id: schools.id }).from(schools).limit(1);
    if (schoolCheck.length === 0) {
      console.log('Empty database detected on stats API request. Seeding baseline data automatically...');
      await ensureDefaultSchoolAndData();
    }

    // 4. If configuration is missing, automatically create it instead of showing an error
    let configRecord = await db.select().from(saasConfig).limit(1);
    if (configRecord.length === 0) {
      console.log('SaaS configuration is missing. Automatically creating default configuration...');
      const inserted = await db.insert(saasConfig).values({
        platformName: 'SGM School ERP SaaS',
        platformLogo: 'https://api.dicebear.com/7.x/initials/svg?seed=SGM',
        defaultCurrency: 'INR',
        timezone: 'Asia/Kolkata',
        country: 'India',
        language: 'English',
        sessionTimeout: 30,
        maintenanceMode: 'false'
      }).returning();
      configRecord = inserted;
    }

    const totalSchoolsCount = (await db.select().from(schools)).length;
    const totalStudentsCount = (await db.select().from(students)).length;
    const totalTeachersCount = (await db.select().from(teachers)).length;
    
    const activeSchoolsList = await db.select().from(schools).where(eq(schools.status, 'active'));
    const suspendedSchoolsCount = (await db.select().from(schools).where(eq(schools.status, 'suspended'))).length;

    // Sum up paid invoices for platform revenue
    const paidInvoices = await db.select().from(feeInvoices).where(eq(feeInvoices.status, 'paid'));
    const totalRevenue = paidInvoices.reduce((acc, inv) => acc + inv.amount, 0);

    const expiredSchoolsCount = (await db.select().from(schools)).filter(s => {
      return s.status === 'suspended' || (s.subscriptionEnd && new Date(s.subscriptionEnd).getTime() < Date.now());
    }).length;

    const schoolsList = await db.select().from(schools);
    const plansCount = {
      basic: schoolsList.filter(s => s.subscriptionPlan === 'basic').length,
      premium: schoolsList.filter(s => s.subscriptionPlan === 'premium').length,
      enterprise: schoolsList.filter(s => s.subscriptionPlan === 'enterprise').length,
    };

    res.json({
      totalSchools: totalSchoolsCount,
      totalStudents: totalStudentsCount,
      totalTeachers: totalTeachersCount,
      totalCollections: paidInvoices.length,
      totalRevenue,
      activeSchools: activeSchoolsList.length,
      expiredSchools: expiredSchoolsCount,
      suspendedSchools: suspendedSchoolsCount,
      plansBreakdown: plansCount,
      config: configRecord[0],
      schoolsList: schoolsList.map(s => ({
        id: s.id,
        name: s.name,
        code: s.code,
        subdomain: s.subdomain,
        status: s.status,
        subscriptionPlan: s.subscriptionPlan,
        subscriptionEnd: s.subscriptionEnd,
        createdAt: s.createdAt,
      }))
    });
  } catch (err: any) {
    console.error('Superadmin stats endpoint failure:', err);
    res.status(500).json({ error: 'Failed to fetch SaaS performance and usage statistics: ' + err.message });
  }
});

// 5a. GET SaaS Platform Configuration (dedicated API)
app.get('/api/superadmin/config', requireAuth, requireRole(['super_admin']), async (req, res) => {
  try {
    // 6. Verify database connection
    try {
      await db.select({ id: schools.id }).from(schools).limit(1);
    } catch (dbErr: any) {
      console.error('Database connection verification failed in /api/superadmin/config:', dbErr);
      return res.status(500).json({ error: 'Database connection failed. Please verify environment SQL configurations.' });
    }

    // 4. If configuration is missing, automatically create it instead of showing an error
    let configRecord = await db.select().from(saasConfig).limit(1);
    if (configRecord.length === 0) {
      console.log('SaaS config record missing on GET request. Auto-creating default configuration...');
      const inserted = await db.insert(saasConfig).values({
        platformName: 'SGM School ERP SaaS',
        platformLogo: 'https://api.dicebear.com/7.x/initials/svg?seed=SGM',
        defaultCurrency: 'INR',
        timezone: 'Asia/Kolkata',
        country: 'India',
        language: 'English',
        sessionTimeout: 30,
        maintenanceMode: 'false'
      }).returning();
      configRecord = inserted;
    }

    res.json(configRecord[0]);
  } catch (err: any) {
    console.error('Failed to load SaaS config:', err);
    res.status(500).json({ error: 'Failed to fetch SaaS platform configuration: ' + err.message });
  }
});

// 5b. PUT SaaS Platform Configuration (dedicated API)
app.put('/api/superadmin/config', requireAuth, requireRole(['super_admin']), async (req, res) => {
  const { 
    platformName, 
    platformLogo, 
    defaultCurrency, 
    timezone, 
    country, 
    language, 
    sessionTimeout, 
    maintenanceMode 
  } = req.body;

  try {
    // 6. Verify database connection
    try {
      await db.select({ id: schools.id }).from(schools).limit(1);
    } catch (dbErr: any) {
      console.error('Database connection verification failed in PUT /api/superadmin/config:', dbErr);
      return res.status(500).json({ error: 'Database connection failed. Please verify environment SQL configurations.' });
    }

    let currentConfig = await db.select().from(saasConfig).limit(1);
    let updated;

    if (currentConfig.length === 0) {
      updated = await db.insert(saasConfig).values({
        platformName: platformName || 'SGM School ERP SaaS',
        platformLogo: platformLogo || 'https://api.dicebear.com/7.x/initials/svg?seed=SGM',
        defaultCurrency: defaultCurrency || 'INR',
        timezone: timezone || 'Asia/Kolkata',
        country: country || 'India',
        language: language || 'English',
        sessionTimeout: sessionTimeout ? parseInt(String(sessionTimeout)) : 30,
        maintenanceMode: maintenanceMode || 'false',
      }).returning();
    } else {
      updated = await db.update(saasConfig).set({
        platformName: platformName !== undefined ? platformName : currentConfig[0].platformName,
        platformLogo: platformLogo !== undefined ? platformLogo : currentConfig[0].platformLogo,
        defaultCurrency: defaultCurrency !== undefined ? defaultCurrency : currentConfig[0].defaultCurrency,
        timezone: timezone !== undefined ? timezone : currentConfig[0].timezone,
        country: country !== undefined ? country : currentConfig[0].country,
        language: language !== undefined ? language : currentConfig[0].language,
        sessionTimeout: sessionTimeout !== undefined ? parseInt(String(sessionTimeout)) : currentConfig[0].sessionTimeout,
        maintenanceMode: maintenanceMode !== undefined ? maintenanceMode : currentConfig[0].maintenanceMode,
        updatedAt: new Date(),
      }).where(eq(saasConfig.id, currentConfig[0].id)).returning();
    }

    res.json({ message: 'SaaS Platform Configuration updated successfully', config: updated[0] });
  } catch (err: any) {
    console.error('Failed to update SaaS config:', err);
    res.status(500).json({ error: 'Failed to update SaaS platform configuration: ' + err.message });
  }
});

// ----------------- AUTOMATIC SYSTEM DATA SEEDER -----------------

async function ensureDefaultSchoolAndData() {
  try {
    const existingSchools = await db.select().from(schools).limit(1);
    if (existingSchools.length === 0) {
      console.log('No schools found. Seeding default school and demo tenant data...');
      
      const defaultSchoolId = 'sgm-default';
      
      // 1. Create Default School
      await db.insert(schools).values({
        id: defaultSchoolId,
        name: 'SGM Elite Academy',
        code: 'SGM101',
        subdomain: 'sgmelite',
        logo: 'https://api.dicebear.com/7.x/initials/svg?seed=SGM',
        address: '123 Education Lane',
        city: 'Springfield',
        state: 'Illinois',
        country: 'India',
        phone: '+91 98765 43210',
        email: 'info@sgmelite.edu',
        website: 'www.sgmelite.edu',
        status: 'active',
        subscriptionPlan: 'premium',
        themePrimary: '#4f46e5',
        themeSecondary: '#06b6d4',
        principalName: 'Dr. Rajesh Kumar',
        academicSession: '2026-2027',
        currency: 'INR',
        timezone: 'Asia/Kolkata',
        language: 'English',
        schoolBoard: 'CBSE',
        schoolRegNo: 'REG-2026-9921A'
      });

      console.log('Seeded default school "SGM Elite Academy" (SGM101).');

      // 2. Associate existing non-super_admin users with default school
      const allUsers = await db.select().from(users);
      for (const u of allUsers) {
        if (u.role !== 'super_admin') {
          await db.update(users).set({ schoolId: defaultSchoolId }).where(eq(users.id, u.id));
        }
      }

      // 3. Seed Students
      const { mockStudents } = await import('./src/mockData.ts');
      for (const s of mockStudents) {
        await db.insert(students).values({
          id: s.id,
          schoolId: defaultSchoolId,
          name: s.name,
          rollNo: s.rollNo,
          gradeClass: s.gradeClass,
          email: s.email,
          phone: s.phone,
          parentName: s.parentName,
          parentPhone: s.parentPhone,
          status: s.status,
          feeStatus: s.feeStatus,
          registrationDate: s.registrationDate,
          gender: s.gender,
          address: s.address,
        });
      }

      // 4. Seed Teachers
      const { mockTeachers } = await import('./src/mockData.ts');
      for (const t of mockTeachers) {
        await db.insert(teachers).values({
          id: t.id,
          schoolId: defaultSchoolId,
          name: t.name,
          subject: t.subject,
          email: t.email,
          phone: t.phone,
          designation: t.designation,
          status: t.status === 'suspended' ? 'inactive' : 'active',
          joiningDate: t.joiningDate,
          qualification: t.qualification,
          baseSalary: t.baseSalary,
        });
      }

      // 5. Seed Invoices
      const { mockInvoices } = await import('./src/mockData.ts');
      for (const inv of mockInvoices) {
        await db.insert(feeInvoices).values({
          id: inv.id,
          schoolId: defaultSchoolId,
          invoiceNo: inv.invoiceNo,
          studentId: inv.studentId,
          studentName: inv.studentName,
          gradeClass: inv.gradeClass,
          amount: inv.amount,
          dueDate: inv.dueDate,
          status: inv.status,
          paidDate: inv.paidDate || null,
          paymentMethod: inv.paymentMethod || null,
        });
      }

      // 6. Seed Salary Slips
      const { mockSalarySlips } = await import('./src/mockData.ts');
      for (const slp of mockSalarySlips) {
        await db.insert(salarySlips).values({
          id: slp.id,
          schoolId: defaultSchoolId,
          slipNo: slp.slipNo,
          teacherId: slp.teacherId,
          teacherName: slp.teacherName,
          baseSalary: slp.baseSalary,
          allowances: slp.allowances,
          deductions: slp.deductions,
          netSalary: slp.netSalary,
          payMonth: slp.payMonth,
          status: slp.status,
          paidDate: slp.paidDate || null,
          paymentMethod: slp.paymentMethod || null,
        });
      }

      // 7. Seed Attendance Records
      const { mockAttendanceRecords } = await import('./src/mockData.ts');
      for (const att of mockAttendanceRecords) {
        await db.insert(attendanceRecords).values({
          id: att.id,
          schoolId: defaultSchoolId,
          date: att.date,
          studentId: att.studentId,
          studentName: att.studentName,
          gradeClass: att.gradeClass,
          status: att.status,
        });
      }

      // 8. Seed Timetable Entries
      const { mockTimetables } = await import('./src/mockData.ts');
      for (const ttb of mockTimetables) {
        await db.insert(timetableEntries).values({
          id: ttb.id,
          schoolId: defaultSchoolId,
          day: ttb.day,
          period: ttb.period,
          time: ttb.time,
          subject: ttb.subject,
          teacherName: ttb.teacherName,
          room: ttb.room,
          gradeClass: ttb.gradeClass,
        });
      }

      // 9. Seed Exam Results
      const { mockExamResults } = await import('./src/mockData.ts');
      for (const exm of mockExamResults) {
        await db.insert(examResults).values({
          id: exm.id,
          schoolId: defaultSchoolId,
          studentId: exm.studentId,
          studentName: exm.studentName,
          gradeClass: exm.gradeClass,
          examType: exm.examType,
          subject: exm.subject,
          marksObtained: exm.marksObtained,
          maxMarks: exm.maxMarks,
          grade: exm.grade,
        });
      }

      // 10. Seed Announcements
      const { mockAnnouncements } = await import('./src/mockData.ts');
      for (const anc of mockAnnouncements) {
        await db.insert(announcements).values({
          id: anc.id,
          schoolId: defaultSchoolId,
          title: anc.title,
          content: anc.content,
          date: anc.date,
          category: anc.category,
          targetAudience: anc.targetAudience,
          senderName: anc.senderName,
        });
      }

      console.log('Seeded complete baseline dataset for "sgm-default".');
    }
  } catch (error) {
    console.error('Error during baseline school/data seeding:', error);
  }
}

// ----------------- START VITE MIDDLEWARE / STATIC SERVERS -----------------

async function startServer() {
  await ensureDefaultSchoolAndData();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SGM ERP Gateway online at http://localhost:${PORT}`);
  });
}

startServer();
