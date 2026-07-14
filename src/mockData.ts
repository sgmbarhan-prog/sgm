import { Student, Teacher, FeeInvoice, AttendanceRecord, TimetableEntry, ExamResult, Announcement, SalarySlip } from './types';

export const mockStudents: Student[] = [
  {
    id: 'STU-1001',
    name: 'Alexander Wright',
    rollNo: '01',
    gradeClass: 'Grade 10-A',
    email: 'alexander.w@school.edu',
    phone: '+1 (555) 234-5678',
    parentName: 'Robert Wright',
    parentPhone: '+1 (555) 234-5670',
    status: 'active',
    feeStatus: 'paid',
    registrationDate: '2024-09-01',
    gender: 'Male',
    address: '742 Evergreen Terrace, Springfield'
  },
  {
    id: 'STU-1002',
    name: 'Sophia Martinez',
    rollNo: '14',
    gradeClass: 'Grade 10-A',
    email: 'sophia.m@school.edu',
    phone: '+1 (555) 345-6789',
    parentName: 'Elena Martinez',
    parentPhone: '+1 (555) 345-6780',
    status: 'active',
    feeStatus: 'pending',
    registrationDate: '2024-09-02',
    gender: 'Female',
    address: '123 Maple Street, Riverdale'
  },
  {
    id: 'STU-1003',
    name: 'Liam Chen',
    rollNo: '08',
    gradeClass: 'Grade 11-B',
    email: 'liam.chen@school.edu',
    phone: '+1 (555) 456-7890',
    parentName: 'David Chen',
    parentPhone: '+1 (555) 456-7891',
    status: 'active',
    feeStatus: 'paid',
    registrationDate: '2023-09-01',
    gender: 'Male',
    address: '89 Lotus Avenue, Metro City'
  },
  {
    id: 'STU-1004',
    name: 'Emma Watson',
    rollNo: '22',
    gradeClass: 'Grade 12-A',
    email: 'emma.watson@school.edu',
    phone: '+1 (555) 567-8901',
    parentName: 'Jane Watson',
    parentPhone: '+1 (555) 567-8900',
    status: 'active',
    feeStatus: 'overdue',
    registrationDate: '2022-09-01',
    gender: 'Female',
    address: '42 Baker Street, London'
  },
  {
    id: 'STU-1005',
    name: 'Marcus Sterling',
    rollNo: '11',
    gradeClass: 'Grade 9-A',
    email: 'marcus.s@school.edu',
    phone: '+1 (555) 678-9012',
    parentName: 'Arthur Sterling',
    parentPhone: '+1 (555) 678-9010',
    status: 'active',
    feeStatus: 'pending',
    registrationDate: '2025-09-01',
    gender: 'Male',
    address: '56 Silver Oak Blvd, Crestview'
  },
  {
    id: 'STU-1006',
    name: 'Chloe Peterson',
    rollNo: '05',
    gradeClass: 'Grade 11-B',
    email: 'chloe.p@school.edu',
    phone: '+1 (555) 789-0123',
    parentName: 'Thomas Peterson',
    parentPhone: '+1 (555) 789-0120',
    status: 'inactive',
    feeStatus: 'paid',
    registrationDate: '2023-09-05',
    gender: 'Female',
    address: '15 Pine Crescent, Woodside'
  },
  {
    id: 'STU-1007',
    name: 'Daniel Kim',
    rollNo: '03',
    gradeClass: 'Grade 12-A',
    email: 'daniel.kim@school.edu',
    phone: '+1 (555) 890-1234',
    parentName: 'Sarah Kim',
    parentPhone: '+1 (555) 890-1230',
    status: 'active',
    feeStatus: 'paid',
    registrationDate: '2022-09-03',
    gender: 'Male',
    address: '908 Cherry Blossom Lane, Seattle'
  }
];

export const mockTeachers: Teacher[] = [
  {
    id: 'TCH-2001',
    name: 'Dr. Sarah Jenkins',
    subject: 'Mathematics',
    email: 'sarah.jenkins@school.edu',
    phone: '+1 (555) 123-0001',
    designation: 'Head of Mathematics Department',
    status: 'active',
    joiningDate: '2018-08-15',
    qualification: 'Ph.D. in Applied Mathematics',
    baseSalary: 4800.00
  },
  {
    id: 'TCH-2002',
    name: 'Prof. David Vance',
    subject: 'Physics',
    email: 'david.vance@school.edu',
    phone: '+1 (555) 123-0002',
    designation: 'Senior Physics Lecturer',
    status: 'active',
    joiningDate: '2020-01-10',
    qualification: 'M.Sc. in Physics',
    baseSalary: 4200.00
  },
  {
    id: 'TCH-2003',
    name: 'Miss Clara Oswald',
    subject: 'English Literature',
    email: 'clara.oswald@school.edu',
    phone: '+1 (555) 123-0003',
    designation: 'English Teacher',
    status: 'active',
    joiningDate: '2021-09-01',
    qualification: 'M.A. in English Literature',
    baseSalary: 3800.00
  },
  {
    id: 'TCH-2004',
    name: 'Dr. Alan Turing',
    subject: 'Computer Science',
    email: 'alan.turing@school.edu',
    phone: '+1 (555) 123-0004',
    designation: 'Coordinator of STEM Programs',
    status: 'active',
    joiningDate: '2019-03-24',
    qualification: 'Ph.D. in Computer Science',
    baseSalary: 5200.00
  },
  {
    id: 'TCH-2005',
    name: 'Mrs. Evelyn Reed',
    subject: 'Chemistry',
    email: 'evelyn.reed@school.edu',
    phone: '+1 (555) 123-0005',
    designation: 'Senior Chemistry Teacher',
    status: 'active',
    joiningDate: '2017-11-05',
    qualification: 'M.Sc. in Organic Chemistry',
    baseSalary: 4000.00
  }
];

export const mockInvoices: FeeInvoice[] = [
  {
    id: 'INV-4001',
    invoiceNo: 'INV-2026-001',
    studentId: 'STU-1001',
    studentName: 'Alexander Wright',
    gradeClass: 'Grade 10-A',
    amount: 1250.00,
    dueDate: '2026-07-20',
    status: 'paid',
    paidDate: '2026-07-05',
    paymentMethod: 'Credit Card'
  },
  {
    id: 'INV-4002',
    invoiceNo: 'INV-2026-002',
    studentId: 'STU-1002',
    studentName: 'Sophia Martinez',
    gradeClass: 'Grade 10-A',
    amount: 1250.00,
    dueDate: '2026-07-20',
    status: 'pending'
  },
  {
    id: 'INV-4003',
    invoiceNo: 'INV-2026-003',
    studentId: 'STU-1003',
    studentName: 'Liam Chen',
    gradeClass: 'Grade 11-B',
    amount: 1400.00,
    dueDate: '2026-07-20',
    status: 'paid',
    paidDate: '2026-07-09',
    paymentMethod: 'Bank Transfer'
  },
  {
    id: 'INV-4004',
    invoiceNo: 'INV-2026-004',
    studentId: 'STU-1004',
    studentName: 'Emma Watson',
    gradeClass: 'Grade 12-A',
    amount: 1500.00,
    dueDate: '2026-06-30',
    status: 'overdue'
  },
  {
    id: 'INV-4005',
    invoiceNo: 'INV-2026-005',
    studentId: 'STU-1005',
    studentName: 'Marcus Sterling',
    gradeClass: 'Grade 9-A',
    amount: 1100.00,
    dueDate: '2026-07-20',
    status: 'pending'
  },
  {
    id: 'INV-4006',
    invoiceNo: 'INV-2026-006',
    studentId: 'STU-1007',
    studentName: 'Daniel Kim',
    gradeClass: 'Grade 12-A',
    amount: 1500.00,
    dueDate: '2026-07-20',
    status: 'paid',
    paidDate: '2026-07-11',
    paymentMethod: 'PayPal'
  }
];

export const mockAnnouncements: Announcement[] = [
  {
    id: 'ANN-001',
    title: 'Annual Science Exhibition 2026',
    content: 'We are pleased to announce the Annual Science Exhibition scheduled for August 15, 2026. All students from Grades 9-12 are encouraged to submit project ideas to their respective science teachers by July 25. Cash prizes and certificates will be awarded to top innovations.',
    date: '2026-07-10',
    category: 'event',
    targetAudience: 'all',
    senderName: 'Principal Office'
  },
  {
    id: 'ANN-002',
    title: 'Staff Meeting: Syllabus Review & Grading Guidelines',
    content: 'There will be a mandatory teachers meeting on Wednesday, July 15 at 3:30 PM in the conference hall to finalize the midterm syllabus and align grading metrics for the new term.',
    date: '2026-07-12',
    category: 'academic',
    targetAudience: 'teachers',
    senderName: 'Academic Director'
  },
  {
    id: 'ANN-003',
    title: 'Midterm Fee Invoice Released',
    content: 'The midterm tuition fee invoices for the academic session 2026 have been successfully generated. Parents are requested to clear all outstanding dues on or before July 20, 2026, to avoid overdue charges.',
    date: '2026-07-01',
    category: 'general',
    targetAudience: 'parents',
    senderName: 'Accounts Department'
  },
  {
    id: 'ANN-004',
    title: 'Notice regarding summer-end academic break',
    content: 'The school will remain closed from July 22 to July 26 for the scheduled summer-end breather. Academic activities will resume on Monday, July 27 as per the standard timetables.',
    date: '2026-07-08',
    category: 'holiday',
    targetAudience: 'all',
    senderName: 'Administrative Board'
  }
];

export const mockTimetables: TimetableEntry[] = [
  // Grade 10-A
  { id: 'T-101', day: 'Monday', period: 1, time: '08:30 AM - 09:20 AM', subject: 'Mathematics', teacherName: 'Dr. Sarah Jenkins', room: 'Room 301', gradeClass: 'Grade 10-A' },
  { id: 'T-102', day: 'Monday', period: 2, time: '09:20 AM - 10:10 AM', subject: 'Physics', teacherName: 'Prof. David Vance', room: 'Room 304', gradeClass: 'Grade 10-A' },
  { id: 'T-103', day: 'Monday', period: 3, time: '10:30 AM - 11:20 AM', subject: 'English Literature', teacherName: 'Miss Clara Oswald', room: 'Room 201', gradeClass: 'Grade 10-A' },
  { id: 'T-104', day: 'Monday', period: 4, time: '11:20 AM - 12:10 PM', subject: 'Chemistry', teacherName: 'Mrs. Evelyn Reed', room: 'Lab 2', gradeClass: 'Grade 10-A' },
  { id: 'T-105', day: 'Monday', period: 5, time: '01:00 PM - 01:50 PM', subject: 'Computer Science', teacherName: 'Dr. Alan Turing', room: 'CS Lab 1', gradeClass: 'Grade 10-A' },
  { id: 'T-106', day: 'Monday', period: 6, time: '01:50 PM - 02:40 PM', subject: 'Study Hall', teacherName: 'Miss Clara Oswald', room: 'Library', gradeClass: 'Grade 10-A' },

  { id: 'T-107', day: 'Tuesday', period: 1, time: '08:30 AM - 09:20 AM', subject: 'Physics', teacherName: 'Prof. David Vance', room: 'Room 304', gradeClass: 'Grade 10-A' },
  { id: 'T-108', day: 'Tuesday', period: 2, time: '09:20 AM - 10:10 AM', subject: 'Mathematics', teacherName: 'Dr. Sarah Jenkins', room: 'Room 301', gradeClass: 'Grade 10-A' },
  { id: 'T-109', day: 'Tuesday', period: 3, time: '10:30 AM - 11:20 AM', subject: 'Computer Science', teacherName: 'Dr. Alan Turing', room: 'CS Lab 1', gradeClass: 'Grade 10-A' },
  { id: 'T-110', day: 'Tuesday', period: 4, time: '11:20 AM - 12:10 PM', subject: 'Chemistry', teacherName: 'Mrs. Evelyn Reed', room: 'Lab 2', gradeClass: 'Grade 10-A' },

  // Grade 12-A
  { id: 'T-201', day: 'Monday', period: 1, time: '08:30 AM - 09:20 AM', subject: 'Computer Science', teacherName: 'Dr. Alan Turing', room: 'CS Lab 1', gradeClass: 'Grade 12-A' },
  { id: 'T-202', day: 'Monday', period: 2, time: '09:20 AM - 10:10 AM', subject: 'Mathematics', teacherName: 'Dr. Sarah Jenkins', room: 'Room 302', gradeClass: 'Grade 12-A' },
  { id: 'T-203', day: 'Monday', period: 3, time: '10:30 AM - 11:20 AM', subject: 'Chemistry', teacherName: 'Mrs. Evelyn Reed', room: 'Lab 2', gradeClass: 'Grade 12-A' },
  { id: 'T-204', day: 'Monday', period: 4, time: '11:20 AM - 12:10 PM', subject: 'Physics', teacherName: 'Prof. David Vance', room: 'Room 304', gradeClass: 'Grade 12-A' }
];

export const mockExamResults: ExamResult[] = [
  // STU-1001 Alexander Wright
  { id: 'ER-001', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', examType: 'Midterm', subject: 'Mathematics', marksObtained: 92, maxMarks: 100, grade: 'A+' },
  { id: 'ER-002', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', examType: 'Midterm', subject: 'Physics', marksObtained: 88, maxMarks: 100, grade: 'A' },
  { id: 'ER-003', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', examType: 'Midterm', subject: 'Chemistry', marksObtained: 85, maxMarks: 100, grade: 'A' },
  { id: 'ER-004', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', examType: 'Midterm', subject: 'English Literature', marksObtained: 95, maxMarks: 100, grade: 'A+' },

  // STU-1002 Sophia Martinez
  { id: 'ER-005', studentId: 'STU-1002', studentName: 'Sophia Martinez', gradeClass: 'Grade 10-A', examType: 'Midterm', subject: 'Mathematics', marksObtained: 79, maxMarks: 100, grade: 'B+' },
  { id: 'ER-006', studentId: 'STU-1002', studentName: 'Sophia Martinez', gradeClass: 'Grade 10-A', examType: 'Midterm', subject: 'Physics', marksObtained: 82, maxMarks: 100, grade: 'B+' },
  { id: 'ER-007', studentId: 'STU-1002', studentName: 'Sophia Martinez', gradeClass: 'Grade 10-A', examType: 'Midterm', subject: 'Chemistry', marksObtained: 91, maxMarks: 100, grade: 'A+' },

  // STU-1004 Emma Watson
  { id: 'ER-008', studentId: 'STU-1004', studentName: 'Emma Watson', gradeClass: 'Grade 12-A', examType: 'Midterm', subject: 'Computer Science', marksObtained: 98, maxMarks: 100, grade: 'A+' },
  { id: 'ER-009', studentId: 'STU-1004', studentName: 'Emma Watson', gradeClass: 'Grade 12-A', examType: 'Midterm', subject: 'Mathematics', marksObtained: 94, maxMarks: 100, grade: 'A+' }
];

export const mockAttendanceRecords: AttendanceRecord[] = [
  // Today's Date or current date context
  { id: 'AT-001', date: '2026-07-13', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', status: 'present' },
  { id: 'AT-002', date: '2026-07-13', studentId: 'STU-1002', studentName: 'Sophia Martinez', gradeClass: 'Grade 10-A', status: 'present' },
  { id: 'AT-003', date: '2026-07-13', studentId: 'STU-1003', studentName: 'Liam Chen', gradeClass: 'Grade 11-B', status: 'absent' },
  { id: 'AT-004', date: '2026-07-13', studentId: 'STU-1004', studentName: 'Emma Watson', gradeClass: 'Grade 12-A', status: 'present' },
  { id: 'AT-005', date: '2026-07-13', studentId: 'STU-1005', studentName: 'Marcus Sterling', gradeClass: 'Grade 9-A', status: 'late' },
  { id: 'AT-006', date: '2026-07-13', studentId: 'STU-1007', studentName: 'Daniel Kim', gradeClass: 'Grade 12-A', status: 'present' },

  // Previous days for Alexander Wright (Grade 10-A) to show in portal history
  { id: 'AT-010', date: '2026-07-10', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', status: 'present' },
  { id: 'AT-011', date: '2026-07-09', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', status: 'present' },
  { id: 'AT-012', date: '2026-07-08', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', status: 'late' },
  { id: 'AT-013', date: '2026-07-07', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', status: 'present' },
  { id: 'AT-014', date: '2026-07-06', studentId: 'STU-1001', studentName: 'Alexander Wright', gradeClass: 'Grade 10-A', status: 'absent' }
];

export const mockSalarySlips: SalarySlip[] = [
  {
    id: 'SLIP-3001',
    slipNo: 'PAY-2026-001',
    teacherId: 'TCH-2001',
    teacherName: 'Dr. Sarah Jenkins',
    baseSalary: 4800.00,
    allowances: 350.00,
    deductions: 120.00,
    netSalary: 5030.00,
    payMonth: 'June 2026',
    status: 'paid',
    paidDate: '2026-06-30',
    paymentMethod: 'Direct Deposit'
  },
  {
    id: 'SLIP-3002',
    slipNo: 'PAY-2026-002',
    teacherId: 'TCH-2002',
    teacherName: 'Prof. David Vance',
    baseSalary: 4200.00,
    allowances: 250.00,
    deductions: 100.00,
    netSalary: 4350.00,
    payMonth: 'June 2026',
    status: 'paid',
    paidDate: '2026-06-30',
    paymentMethod: 'Direct Deposit'
  },
  {
    id: 'SLIP-3003',
    slipNo: 'PAY-2026-003',
    teacherId: 'TCH-2003',
    teacherName: 'Miss Clara Oswald',
    baseSalary: 3800.00,
    allowances: 200.00,
    deductions: 80.00,
    netSalary: 3920.00,
    payMonth: 'June 2026',
    status: 'paid',
    paidDate: '2026-06-30',
    paymentMethod: 'Direct Deposit'
  },
  {
    id: 'SLIP-3004',
    slipNo: 'PAY-2026-004',
    teacherId: 'TCH-2004',
    teacherName: 'Dr. Alan Turing',
    baseSalary: 5200.00,
    allowances: 400.00,
    deductions: 150.00,
    netSalary: 5450.00,
    payMonth: 'June 2026',
    status: 'paid',
    paidDate: '2026-06-30',
    paymentMethod: 'Direct Deposit'
  },
  {
    id: 'SLIP-3005',
    slipNo: 'PAY-2026-005',
    teacherId: 'TCH-2005',
    teacherName: 'Mrs. Evelyn Reed',
    baseSalary: 4000.00,
    allowances: 250.00,
    deductions: 90.00,
    netSalary: 4160.00,
    payMonth: 'June 2026',
    status: 'paid',
    paidDate: '2026-06-30',
    paymentMethod: 'Direct Deposit'
  },
  {
    id: 'SLIP-3006',
    slipNo: 'PAY-2026-006',
    teacherId: 'TCH-2003',
    teacherName: 'Miss Clara Oswald',
    baseSalary: 3800.00,
    allowances: 200.00,
    deductions: 80.00,
    netSalary: 3920.00,
    payMonth: 'July 2026',
    status: 'pending'
  }
];
