import { db } from './index.ts';
import { users } from './schema.ts';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('Seeding database users...');
  
  const defaultPassword = 'Password@123';
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(defaultPassword, salt);

  const sampleUsers = [
    {
      schoolId: 'sgm-default',
      username: 'superadmin',
      email: 'superadmin@sgm.edu',
      passwordHash,
      fullName: 'Super Admin User',
      mobile: '9450011111',
      role: 'super_admin',
      profilePhoto: 'https://api.dicebear.com/7.x/adventurer/svg?seed=superadmin',
      status: 'active',
    },
    {
      schoolId: 'sgm-default',
      username: 'admin',
      email: 'admin@sgm.edu',
      passwordHash,
      fullName: 'Admin Administrator',
      mobile: '9450022222',
      role: 'admin',
      profilePhoto: 'https://api.dicebear.com/7.x/adventurer/svg?seed=admin',
      status: 'active',
    },
    {
      schoolId: 'sgm-default',
      username: 'principal',
      email: 'principal@sgm.edu',
      passwordHash,
      fullName: 'Dr. Devendra Mishra',
      mobile: '9450033333',
      role: 'principal',
      profilePhoto: 'https://api.dicebear.com/7.x/adventurer/svg?seed=principal',
      status: 'active',
    },
    {
      schoolId: 'sgm-default',
      username: 'teacher',
      email: 'teacher@sgm.edu',
      passwordHash,
      fullName: 'Anjali Sharma',
      mobile: '9450044444',
      role: 'teacher',
      profilePhoto: 'https://api.dicebear.com/7.x/adventurer/svg?seed=teacher',
      status: 'active',
    },
    {
      schoolId: 'sgm-default',
      username: 'accountant',
      email: 'accountant@sgm.edu',
      passwordHash,
      fullName: 'Ramesh Kumar',
      mobile: '9450055555',
      role: 'accountant',
      profilePhoto: 'https://api.dicebear.com/7.x/adventurer/svg?seed=accountant',
      status: 'active',
    },
    {
      schoolId: 'sgm-default',
      username: 'receptionist',
      email: 'reception@sgm.edu',
      passwordHash,
      fullName: 'Priya Verma',
      mobile: '9450066666',
      role: 'receptionist',
      profilePhoto: 'https://api.dicebear.com/7.x/adventurer/svg?seed=receptionist',
      status: 'active',
    },
    {
      schoolId: 'sgm-default',
      username: 'student',
      email: 'student@sgm.edu',
      passwordHash,
      fullName: 'Rahul Gupta',
      mobile: '9450077777',
      role: 'student',
      profilePhoto: 'https://api.dicebear.com/7.x/adventurer/svg?seed=student',
      status: 'active',
    },
    {
      schoolId: 'sgm-default',
      username: 'parent',
      email: 'parent@sgm.edu',
      passwordHash,
      fullName: 'Sanjay Gupta',
      mobile: '9450088888',
      role: 'parent',
      profilePhoto: 'https://api.dicebear.com/7.x/adventurer/svg?seed=parent',
      status: 'active',
    }
  ];

  for (const user of sampleUsers) {
    try {
      await db.insert(users)
        .values(user)
        .onConflictDoUpdate({
          target: users.username,
          set: {
            email: user.email,
            passwordHash: user.passwordHash,
            fullName: user.fullName,
            mobile: user.mobile,
            role: user.role,
            status: user.status,
          }
        });
      console.log(`Seeded user: ${user.username}`);
    } catch (err) {
      console.error(`Error seeding ${user.username}:`, err);
    }
  }

  console.log('Database seeding complete.');
}

seed().catch(err => {
  console.error('Seed script failed:', err);
});
