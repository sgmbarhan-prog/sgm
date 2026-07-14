import { pgTable, serial, text, timestamp, uniqueIndex, integer, real } from 'drizzle-orm/pg-core';

export const schools = pgTable('schools', {
  id: text('id').primaryKey(), // UUID string
  name: text('name').notNull(),
  code: text('code').notNull().unique(),
  subdomain: text('subdomain'),
  logo: text('logo'),
  address: text('address'),
  city: text('city'),
  state: text('state'),
  country: text('country'),
  phone: text('phone'),
  email: text('email'),
  website: text('website'),
  status: text('status').notNull().default('active'), // 'active', 'inactive', 'suspended'
  subscriptionPlan: text('subscription_plan').notNull().default('basic'), // 'basic', 'premium', 'enterprise'
  subscriptionStart: timestamp('subscription_start').defaultNow().notNull(),
  subscriptionEnd: timestamp('subscription_end'),
  themePrimary: text('theme_primary').default('#4f46e5'),
  themeSecondary: text('theme_secondary').default('#06b6d4'),
  emailSettings: text('email_settings'), // JSON stringified configuration
  smsSettings: text('sms_settings'),
  whatsappSettings: text('whatsapp_settings'),
  principalName: text('principal_name'),
  academicSession: text('academic_session').default('2026-2027'),
  currency: text('currency').default('INR'),
  timezone: text('timezone').default('Asia/Kolkata'),
  language: text('language').default('English'),
  schoolBoard: text('school_board').default('CBSE'),
  schoolRegNo: text('school_reg_no'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  schoolId: text('school_id'), // Null for global super_admin, text for school's school_id
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  fullName: text('full_name').notNull(),
  mobile: text('mobile'),
  role: text('role').notNull(), // 'super_admin', 'admin', 'principal', 'teacher', 'accountant', 'receptionist', 'student', 'parent'
  profilePhoto: text('profile_photo'),
  status: text('status').notNull().default('active'), // 'active', 'inactive'
  googleId: text('google_id'),
  lastLogin: timestamp('last_login'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const emailSettings = pgTable('email_settings', {
  id: serial('id').primaryKey(),
  schoolId: text('school_id'),
  smtpEmail: text('smtp_email').notNull(),
  smtpPassword: text('smtp_password').notNull(),
  schoolName: text('school_name').notNull(),
  senderName: text('sender_name').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const emailLogs = pgTable('email_logs', {
  id: serial('id').primaryKey(),
  schoolId: text('school_id'),
  recipientEmail: text('recipient_email').notNull(),
  subject: text('subject').notNull(),
  status: text('status').notNull(), // 'Sent', 'Failed'
  errorMessage: text('error_message'),
  sentAt: timestamp('sent_at').defaultNow().notNull(),
});

// MULTI-TENANT ENTITIES FOR SCHOOL WORKSPACES

export const students = pgTable('students', {
  id: text('id').primaryKey(), // STU-XXXX string or uuid
  schoolId: text('school_id').notNull(),
  name: text('name').notNull(),
  rollNo: text('roll_no'),
  gradeClass: text('grade_class').notNull(),
  email: text('email'),
  phone: text('phone'),
  parentName: text('parent_name'),
  parentPhone: text('parent_phone'),
  status: text('status').notNull().default('active'), // 'active', 'inactive'
  feeStatus: text('fee_status').notNull().default('pending'), // 'paid', 'pending', 'overdue'
  registrationDate: text('registration_date'),
  gender: text('gender'),
  address: text('address'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const teachers = pgTable('teachers', {
  id: text('id').primaryKey(), // TCH-XXXX string or uuid
  schoolId: text('school_id').notNull(),
  name: text('name').notNull(),
  subject: text('subject'),
  email: text('email'),
  phone: text('phone'),
  designation: text('designation'),
  status: text('status').notNull().default('active'), // 'active', 'suspended'
  joiningDate: text('joining_date'),
  qualification: text('qualification'),
  baseSalary: real('base_salary'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const feeInvoices = pgTable('fee_invoices', {
  id: text('id').primaryKey(), // INV-XXXX string or uuid
  schoolId: text('school_id').notNull(),
  invoiceNo: text('invoice_no').notNull(),
  studentId: text('student_id').notNull(),
  studentName: text('student_name').notNull(),
  gradeClass: text('grade_class').notNull(),
  amount: real('amount').notNull(),
  dueDate: text('due_date').notNull(),
  status: text('status').notNull().default('pending'), // 'paid', 'pending', 'overdue'
  paidDate: text('paid_date'),
  paymentMethod: text('payment_method'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const salarySlips = pgTable('salary_slips', {
  id: text('id').primaryKey(), // SLP-XXXX string or uuid
  schoolId: text('school_id').notNull(),
  slipNo: text('slip_no').notNull(),
  teacherId: text('teacher_id').notNull(),
  teacherName: text('teacher_name').notNull(),
  baseSalary: real('base_salary').notNull(),
  allowances: real('allowances').notNull().default(0),
  deductions: real('deductions').notNull().default(0),
  netSalary: real('net_salary').notNull(),
  payMonth: text('pay_month').notNull(),
  status: text('status').notNull().default('pending'), // 'paid', 'pending'
  paidDate: text('paid_date'),
  paymentMethod: text('payment_method'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const attendanceRecords = pgTable('attendance_records', {
  id: text('id').primaryKey(), // ATT-XXXX string or uuid
  schoolId: text('school_id').notNull(),
  date: text('date').notNull(),
  studentId: text('student_id').notNull(),
  studentName: text('student_name').notNull(),
  gradeClass: text('grade_class').notNull(),
  status: text('status').notNull(), // 'present', 'absent', 'late'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const timetableEntries = pgTable('timetable_entries', {
  id: text('id').primaryKey(), // TTB-XXXX string or uuid
  schoolId: text('school_id').notNull(),
  day: text('day').notNull(), // 'Monday', etc.
  period: integer('period').notNull(),
  time: text('time'),
  subject: text('subject'),
  teacherName: text('teacher_name'),
  room: text('room'),
  gradeClass: text('grade_class'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const examResults = pgTable('exam_results', {
  id: text('id').primaryKey(), // EXM-XXXX string or uuid
  schoolId: text('school_id').notNull(),
  studentId: text('student_id').notNull(),
  studentName: text('student_name').notNull(),
  gradeClass: text('grade_class').notNull(),
  examType: text('exam_type').notNull(), // 'Midterm', 'Final Term', 'Unit Test'
  subject: text('subject').notNull(),
  marksObtained: integer('marks_obtained').notNull(),
  maxMarks: integer('max_marks').notNull(),
  grade: text('grade').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const announcements = pgTable('announcements', {
  id: text('id').primaryKey(), // ANC-XXXX string or uuid
  schoolId: text('school_id').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  date: text('date').notNull(),
  category: text('category').notNull(), // 'academic', 'event', 'holiday', 'exam', 'general'
  targetAudience: text('target_audience').notNull(), // 'all', 'teachers', 'students', 'parents'
  senderName: text('sender_name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// FEE STRUCTURE MANAGEMENT TABLES
export const feeCategories = pgTable('fee_categories', {
  id: text('id').primaryKey(), // CAT-XXXX
  schoolId: text('school_id').notNull(),
  name: text('name').notNull(),
  isSystem: text('is_system').default('false').notNull(), // 'true' or 'false'
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const feeStructures = pgTable('fee_structures', {
  id: text('id').primaryKey(), // STR-XXXX
  schoolId: text('school_id').notNull(),
  name: text('name').notNull(),
  academicSession: text('academic_session').notNull(),
  gradeClass: text('grade_class').notNull(),
  section: text('section'), // Optional section-wise
  status: text('status').default('active').notNull(), // 'active', 'inactive'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const feeStructureItems = pgTable('fee_structure_items', {
  id: text('id').primaryKey(), // ITEM-XXXX
  schoolId: text('school_id').notNull(),
  feeStructureId: text('fee_structure_id').notNull(),
  feeCategoryId: text('fee_category_id').notNull(),
  amount: real('amount').notNull(),
  schedule: text('schedule').notNull(), // 'monthly', 'quarterly', 'half-yearly', 'yearly', 'one_time'
  dueDate: text('due_date'), // standard formatted date or string description
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const studentFeeAssignments = pgTable('student_fee_assignments', {
  id: text('id').primaryKey(), // SFA-XXXX
  schoolId: text('school_id').notNull(),
  studentId: text('student_id').notNull(),
  feeStructureId: text('fee_structure_id').notNull(),
  discountType: text('discount_type'), // 'percentage', 'fixed', 'scholarship', 'sibling'
  discountValue: real('discount_value').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const feeEditHistory = pgTable('fee_edit_history', {
  id: text('id').primaryKey(), // FEH-XXXX
  schoolId: text('school_id').notNull(),
  feeStructureId: text('fee_structure_id').notNull(),
  itemName: text('item_name').notNull(),
  oldAmount: real('old_amount'),
  newAmount: real('new_amount'),
  editedBy: text('edited_by').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const saasConfig = pgTable('saas_config', {
  id: serial('id').primaryKey(),
  platformName: text('platform_name').notNull().default('SGM School ERP SaaS'),
  platformLogo: text('platform_logo').default('https://api.dicebear.com/7.x/initials/svg?seed=SGM'),
  defaultCurrency: text('default_currency').notNull().default('INR'),
  timezone: text('timezone').notNull().default('Asia/Kolkata'),
  country: text('country').notNull().default('India'),
  language: text('language').notNull().default('English'),
  sessionTimeout: integer('session_timeout').notNull().default(30), // timeout in minutes
  maintenanceMode: text('maintenance_mode').notNull().default('false'), // 'true' or 'false'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});



