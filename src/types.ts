/**
 * Types and Interfaces for the School Management ERP system
 */

export type UserRole = 
  | 'super_admin' 
  | 'admin' 
  | 'principal' 
  | 'teacher' 
  | 'accountant' 
  | 'receptionist' 
  | 'student' 
  | 'parent';

export interface AppUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  associatedId?: string; // Links to Student ID or Teacher ID if applicable
  schoolId?: string | null;
}

export interface School {
  id: string;
  name: string;
  code: string;
  subdomain?: string;
  logo?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  phone?: string;
  email?: string;
  website?: string;
  status: 'active' | 'inactive' | 'suspended';
  subscriptionPlan: 'basic' | 'premium' | 'enterprise';
  subscriptionStart: string;
  subscriptionEnd?: string;
  themePrimary?: string;
  themeSecondary?: string;
  principalName?: string;
  academicSession?: string;
  currency?: string;
  timezone?: string;
  language?: string;
  schoolBoard?: string;
  schoolRegNo?: string;
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  rollNo: string;
  gradeClass: string;
  email: string;
  phone: string;
  parentName: string;
  parentPhone: string;
  status: 'active' | 'inactive';
  feeStatus: 'paid' | 'pending' | 'overdue';
  registrationDate: string;
  gender: 'Male' | 'Female' | 'Other';
  address: string;
}

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  email: string;
  phone: string;
  designation: string;
  status: 'active' | 'suspended';
  joiningDate: string;
  qualification: string;
  baseSalary?: number;
}

export interface SalarySlip {
  id: string;
  slipNo: string;
  teacherId: string;
  teacherName: string;
  baseSalary: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  payMonth: string; // e.g., 'July 2026'
  status: 'paid' | 'pending';
  paidDate?: string;
  paymentMethod?: string;
}

export interface FeeInvoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  studentName: string;
  gradeClass: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  paidDate?: string;
  paymentMethod?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  studentId: string;
  studentName: string;
  gradeClass: string;
  status: 'present' | 'absent' | 'late';
}

export interface TimetableEntry {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  period: number; // 1 to 6
  time: string;
  subject: string;
  teacherName: string;
  room: string;
  gradeClass: string;
}

export interface ExamResult {
  id: string;
  studentId: string;
  studentName: string;
  gradeClass: string;
  examType: 'Midterm' | 'Final Term' | 'Unit Test';
  subject: string;
  marksObtained: number;
  maxMarks: number;
  grade: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  category: 'academic' | 'event' | 'holiday' | 'exam' | 'general';
  targetAudience: 'all' | 'teachers' | 'students' | 'parents';
  senderName: string;
}

export interface FeeCategory {
  id: string;
  schoolId: string;
  name: string;
  isSystem: string; // 'true' or 'false'
  description?: string;
  createdAt: string;
}

export interface FeeStructure {
  id: string;
  schoolId: string;
  name: string;
  academicSession: string;
  gradeClass: string;
  section?: string | null;
  status: string; // 'active' or 'inactive'
  createdAt: string;
  items?: FeeStructureItem[];
}

export interface FeeStructureItem {
  id: string;
  schoolId: string;
  feeStructureId: string;
  feeCategoryId: string;
  amount: number;
  schedule: string; // 'monthly' | 'yearly' | 'one-time' | 'quarterly'
  dueDate?: string | null;
  createdAt: string;
}

export interface StudentFeeAssignment {
  id: string;
  schoolId: string;
  studentId: string;
  feeStructureId: string;
  discountType?: string | null; // 'percentage' | 'fixed' | 'scholarship' | 'sibling'
  discountValue?: number;
  createdAt: string;
}

export interface FeeEditHistory {
  id: string;
  schoolId: string;
  feeStructureId: string;
  itemName: string;
  oldAmount?: number | null;
  newAmount?: number | null;
  editedBy: string;
  createdAt: string;
}

export interface SaasConfig {
  id: number;
  platformName: string;
  platformLogo?: string | null;
  defaultCurrency: string;
  timezone: string;
  country: string;
  language: string;
  sessionTimeout: number;
  maintenanceMode: string;
  createdAt: string;
  updatedAt: string;
}

