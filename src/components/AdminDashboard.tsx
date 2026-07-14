import React, { useState } from 'react';
import { 
  Users, 
  GraduationCap, 
  Calendar, 
  CreditCard, 
  BookOpen, 
  ClipboardCheck, 
  FileText, 
  Settings, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit, 
  Clock, 
  Megaphone, 
  CheckCircle, 
  LogOut, 
  Bell, 
  UserPlus, 
  FileCheck,
  TrendingUp,
  MapPin,
  CalendarDays,
  Printer,
  Shield
} from 'lucide-react';
import { Layers, Award, FileSpreadsheet, Landmark, Truck, ClipboardList } from 'lucide-react';
import PrintableFeeSlipModal from './PrintableFeeSlipModal';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  Student, 
  Teacher, 
  FeeInvoice, 
  Announcement, 
  TimetableEntry, 
  ExamResult, 
  AttendanceRecord,
  AppUser,
  SalarySlip
} from '../types';
import { 
  mockStudents, 
  mockTeachers, 
  mockInvoices, 
  mockAnnouncements, 
  mockTimetables, 
  mockExamResults, 
  mockAttendanceRecords,
  mockSalarySlips
} from '../mockData';

import UserManagement from './UserManagement.tsx';
import FeesModule from './FeesModule.tsx';
import ClassSectionModule from './ClassSectionModule.tsx';
import StaffModule from './StaffModule.tsx';
import HomeworkModule from './HomeworkModule.tsx';
import LibraryModule from './LibraryModule.tsx';
import FacilityManagementModule from './FacilityManagementModule.tsx';
import CertificatesModule from './CertificatesModule.tsx';
import ReportsModule from './ReportsModule.tsx';
import SaaSSchoolsModule from './SaaSSchoolsModule.tsx';
import { authFetch, getJsonResponse } from '../lib/auth-service.ts';

interface AdminDashboardProps {
  user: AppUser;
  onLogout: () => void;
}

type TabType = 
  | 'overview' 
  | 'students' 
  | 'teachers' 
  | 'staff'
  | 'classes'
  | 'attendance' 
  | 'fees' 
  | 'exams' 
  | 'timetable' 
  | 'homework'
  | 'library'
  | 'facilities'
  | 'announcements'
  | 'certificates'
  | 'reports'
  | 'users'
  | 'schools';

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>(user.role === 'super_admin' ? 'schools' : 'overview');
  
  // LIVE STATES initialized with mock database records
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [teachers, setTeachers] = useState<Teacher[]>(mockTeachers);
  const [invoices, setInvoices] = useState<FeeInvoice[]>(mockInvoices);
  const [salarySlips, setSalarySlips] = useState<SalarySlip[]>(mockSalarySlips);
  const [announcements, setAnnouncements] = useState<Announcement[]>(mockAnnouncements);
  const [timetable, setTimetable] = useState<TimetableEntry[]>(mockTimetables);
  const [examResults, setExamResults] = useState<ExamResult[]>(mockExamResults);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(mockAttendanceRecords);

  const [schoolSettings, setSchoolSettings] = React.useState<any>(null);
  const [dbLoading, setDbLoading] = React.useState(false);

  // SaaS Multi-School states for Super Admin
  const [activeSchoolId, setActiveSchoolId] = useState<string>('');
  const [saasStats, setSaasStats] = useState<any>(null);
  const [saasLoading, setSaasLoading] = useState(false);
  const [showAddSchoolModal, setShowAddSchoolModal] = useState(false);
  const [showEditSchoolModal, setShowEditSchoolModal] = useState(false);
  const [editingSchool, setEditingSchool] = useState<any>(null);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [resetPasswordUserId, setResetPasswordUserId] = useState<number | null>(null);
  const [resetPasswordUserName, setResetPasswordUserName] = useState<string>('');

  const fetchTenantDatabase = async (targetSchId?: string) => {
    // If user is super_admin but hasn't selected a school, don't run these fetches yet
    if (user.role === 'super_admin' && !targetSchId && !activeSchoolId) {
      setSchoolSettings(null);
      setStudents([]);
      setTeachers([]);
      setInvoices([]);
      setSalarySlips([]);
      setAttendance([]);
      setTimetable([]);
      setExamResults([]);
      setAnnouncements([]);
      return;
    }

    const currentSchoolId = targetSchId !== undefined ? targetSchId : activeSchoolId;
    const queryParam = currentSchoolId ? `?schoolId=${currentSchoolId}` : '';

    try {
      setDbLoading(true);
      
      const brandingRes = await authFetch(`/api/school/settings${queryParam}`);
      if (brandingRes.ok) {
        const data = await getJsonResponse(brandingRes);
        setSchoolSettings(data);
      }

      const studRes = await authFetch(`/api/students${queryParam}`);
      if (studRes.ok) {
        const data = await getJsonResponse(studRes);
        setStudents(data);
      }

      const teachRes = await authFetch(`/api/teachers${queryParam}`);
      if (teachRes.ok) {
        const data = await getJsonResponse(teachRes);
        setTeachers(data);
      }

      const invRes = await authFetch(`/api/fees${queryParam}`);
      if (invRes.ok) {
        const data = await getJsonResponse(invRes);
        setInvoices(data);
      }

      const salRes = await authFetch(`/api/salary-slips${queryParam}`);
      if (salRes.ok) {
        const data = await getJsonResponse(salRes);
        setSalarySlips(data);
      }

      const attRes = await authFetch(`/api/attendance${queryParam}`);
      if (attRes.ok) {
        const data = await getJsonResponse(attRes);
        setAttendance(data);
      }

      const ttRes = await authFetch(`/api/timetable${queryParam}`);
      if (ttRes.ok) {
        const data = await getJsonResponse(ttRes);
        setTimetable(data);
      }

      const exRes = await authFetch(`/api/exams${queryParam}`);
      if (exRes.ok) {
        const data = await getJsonResponse(exRes);
        setExamResults(data);
      }

      const annRes = await authFetch(`/api/announcements${queryParam}`);
      if (annRes.ok) {
        const data = await getJsonResponse(annRes);
        setAnnouncements(data);
      }
    } catch (err) {
      console.error('Failed to sync tenant ERP databases:', err);
    } finally {
      setDbLoading(false);
    }
  };

  const fetchSaasData = async () => {
    if (user.role !== 'super_admin') return;
    try {
      setSaasLoading(true);
      const res = await authFetch('/api/superadmin/stats');
      if (res.ok) {
        const data = await getJsonResponse(res);
        setSaasStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch SaaS stats:', err);
    } finally {
      setSaasLoading(false);
    }
  };

  React.useEffect(() => {
    if (user.role === 'super_admin') {
      fetchSaasData();
    }
    fetchTenantDatabase();
  }, [activeSchoolId]);

  React.useEffect(() => {
    if (activeTab === 'schools' && user.role === 'super_admin') {
      fetchSaasData();
    }
  }, [activeTab]);

  // Filter & Search states
  const [studentSearch, setStudentSearch] = useState('');
  const [studentFilterClass, setStudentFilterClass] = useState('All');
  const [teacherSearch, setTeacherSearch] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('All');
  const [salaryStatusFilter, setSalaryStatusFilter] = useState('All');
  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState('Grade 10-A');
  const [attendanceDate, setAttendanceDate] = useState('2026-07-13');

  // Interactive Form Dialog structures
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [showAddInvoiceModal, setShowAddInvoiceModal] = useState(false);
  const [showAddSalaryModal, setShowAddSalaryModal] = useState(false);
  const [showAddAnnouncementModal, setShowAddAnnouncementModal] = useState(false);
  const [showAddTimetableModal, setShowAddTimetableModal] = useState(false);
  const [showAddGradeModal, setShowAddGradeModal] = useState(false);
  const [selectedInvoiceForSlip, setSelectedInvoiceForSlip] = useState<FeeInvoice | null>(null);

  // New salary form values
  const [newSalary, setNewSalary] = useState({
    teacherId: '',
    allowances: 200,
    deductions: 50,
    payMonth: 'July 2026'
  });

  const [financeSubTab, setFinanceSubTab] = useState<'fees' | 'salaries'>('fees');
  const [feesViewMode, setFeesViewMode] = useState<'student_fees' | 'teacher_salaries'>('student_fees');

  // Success Toast indicator
  const [toastMessage, setToastMessage] = useState('');

  // Editing structures
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSystemBackup = () => {
    try {
      const backupObj = {
        schoolSettings,
        students,
        teachers,
        invoices,
        salarySlips,
        announcements,
        timetable,
        examResults,
        attendance,
        version: '1.0.0',
        timestamp: new Date().toISOString()
      };
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `SGM_ERP_SystemBackup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      triggerToast('Offline system audit database backup downloaded successfully!');
    } catch (err) {
      triggerToast('Failed to compile local system backup');
    }
  };

  const handleSystemRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.schoolSettings) setSchoolSettings(parsed.schoolSettings);
          if (parsed.students) setStudents(parsed.students);
          if (parsed.teachers) setTeachers(parsed.teachers);
          if (parsed.invoices) setInvoices(parsed.invoices);
          if (parsed.salarySlips) setSalarySlips(parsed.salarySlips);
          if (parsed.announcements) setAnnouncements(parsed.announcements);
          if (parsed.timetable) setTimetable(parsed.timetable);
          if (parsed.examResults) setExamResults(parsed.examResults);
          if (parsed.attendance) setAttendance(parsed.attendance);
          triggerToast('System backup restored successfully to local state!');
        } catch (err) {
          triggerToast('Invalid backup file formatting or structure.');
        }
      };
    }
  };

  // --- STUDENTS HANDLERS ---
  const [newStudent, setNewStudent] = useState<Partial<Student>>({
    name: '', gradeClass: 'Grade 10-A', gender: 'Male', parentName: '', phone: '', email: '', parentPhone: '', address: ''
  });

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const idNum = 1000 + students.length + 1;
    const generatedRoll = String(students.filter(s => s.gradeClass === newStudent.gradeClass).length + 1).padStart(2, '0');
    
    const created: Student = {
      id: `STU-${idNum}`,
      name: newStudent.name || 'Anonymous Student',
      rollNo: generatedRoll,
      gradeClass: newStudent.gradeClass || 'Grade 10-A',
      email: newStudent.email || `${newStudent.name?.toLowerCase().replace(/\s/g, '')}@school.edu`,
      phone: newStudent.phone || '+1 (555) 000-0000',
      parentName: newStudent.parentName || 'Parent Name',
      parentPhone: newStudent.parentPhone || '+1 (555) 000-0000',
      status: 'active',
      feeStatus: 'pending',
      registrationDate: new Date().toISOString().split('T')[0],
      gender: (newStudent.gender as 'Male' | 'Female' | 'Other') || 'Male',
      address: newStudent.address || 'Standard Address'
    };

    setStudents([created, ...students]);
    setShowAddStudentModal(false);
    setNewStudent({ name: '', gradeClass: 'Grade 10-A', gender: 'Male', parentName: '', phone: '', email: '', parentPhone: '', address: '' });
    triggerToast(`Registered Student: ${created.name} successfully!`);

    try {
      const res = await authFetch('/api/students', {
        method: 'POST',
        body: JSON.stringify(created)
      });
      await getJsonResponse(res);
    } catch (err) {
      console.error('Failed to sync student with backend database:', err);
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (confirm('Are you sure you want to dismiss this student?')) {
      setStudents(students.filter(s => s.id !== id));
      triggerToast('Student record dismissed.');

      try {
        const res = await authFetch(`/api/students/${id}`, { method: 'DELETE' });
        await getJsonResponse(res);
      } catch (err) {
        console.error('Failed to delete student from backend:', err);
      }
    }
  };

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    const backup = editingStudent;
    setStudents(students.map(s => s.id === backup.id ? backup : s));
    setEditingStudent(null);
    triggerToast(`Updated profile for ${backup.name}.`);

    try {
      const res = await authFetch(`/api/students/${backup.id}`, {
        method: 'PUT',
        body: JSON.stringify(backup)
      });
      await getJsonResponse(res);
    } catch (err) {
      console.error('Failed to update student profile on server:', err);
    }
  };

  // --- TEACHERS HANDLERS ---
  const [newTeacher, setNewTeacher] = useState<Partial<Teacher>>({
    name: '', subject: 'Mathematics', qualification: 'M.Sc.', email: '', phone: '', designation: 'Senior Teacher'
  });

  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const idNum = 2000 + teachers.length + 1;

    const created: Teacher = {
      id: `TCH-${idNum}`,
      name: newTeacher.name || 'Prof. Instructor',
      subject: newTeacher.subject || 'Mathematics',
      qualification: newTeacher.qualification || 'M.Sc.',
      email: newTeacher.email || `${newTeacher.name?.toLowerCase().replace(/\s/g, '')}@school.edu`,
      phone: newTeacher.phone || '+1 (555) 123-0000',
      designation: newTeacher.designation || 'Lecturer',
      status: 'active',
      joiningDate: new Date().toISOString().split('T')[0]
    };

    setTeachers([created, ...teachers]);
    setShowAddTeacherModal(false);
    setNewTeacher({ name: '', subject: 'Mathematics', qualification: 'M.Sc.', email: '', phone: '', designation: 'Senior Teacher' });
    triggerToast(`Added Educator: ${created.name}`);
  };

  // --- FEES HANDLERS ---
  const [newInvoice, setNewInvoice] = useState({
    studentId: '', amount: 1200, dueDate: '2026-07-25'
  });

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedStudent = students.find(s => s.id === newInvoice.studentId);
    if (!selectedStudent) return alert('Invalid Student Selection');

    const created: FeeInvoice = {
      id: `INV-${4000 + invoices.length + 1}`,
      invoiceNo: `INV-2026-${String(invoices.length + 1).padStart(3, '0')}`,
      studentId: selectedStudent.id,
      studentName: selectedStudent.name,
      gradeClass: selectedStudent.gradeClass,
      amount: Number(newInvoice.amount),
      dueDate: newInvoice.dueDate,
      status: 'pending'
    };

    setInvoices([created, ...invoices]);
    // Also update student feeStatus
    setStudents(students.map(s => s.id === selectedStudent.id ? { ...s, feeStatus: 'pending' } : s));
    setShowAddInvoiceModal(false);
    triggerToast(`Invoiced ${selectedStudent.name} for $${created.amount}.`);
  };

  const handleMarkPaid = (invId: string) => {
    setInvoices(invoices.map(inv => {
      if (inv.id === invId) {
        // Also update student feeStatus
        setStudents(students.map(s => s.id === inv.studentId ? { ...s, feeStatus: 'paid' } : s));
        return {
          ...inv,
          status: 'paid',
          paidDate: new Date().toISOString().split('T')[0],
          paymentMethod: 'Cash/Offline Collect'
        };
      }
      return inv;
    }));
    triggerToast('Invoice labeled PAID.');
  };

  const handleDeleteInvoice = (invId: string) => {
    if (confirm('Are you sure you want to cancel and delete this student invoice?')) {
      setInvoices(invoices.filter(inv => inv.id !== invId));
      triggerToast('Invoice cancelled and deleted.');
    }
  };

  const handleCreateSalarySlip = (e: React.FormEvent) => {
    e.preventDefault();
    const targetTeacher = teachers.find(t => t.id === newSalary.teacherId);
    if (!targetTeacher) return alert('Please select a teacher');
    const baseVal = targetTeacher.baseSalary || 3500;
    const allowancesVal = Number(newSalary.allowances);
    const deductionsVal = Number(newSalary.deductions);
    const netVal = baseVal + allowancesVal - deductionsVal;

    const created: SalarySlip = {
      id: `SLIP-${3000 + salarySlips.length + 1}`,
      slipNo: `PAY-2026-${String(salarySlips.length + 1).padStart(3, '0')}`,
      teacherId: targetTeacher.id,
      teacherName: targetTeacher.name,
      baseSalary: baseVal,
      allowances: allowancesVal,
      deductions: deductionsVal,
      netSalary: netVal,
      payMonth: newSalary.payMonth,
      status: 'pending'
    };

    setSalarySlips([created, ...salarySlips]);
    setShowAddSalaryModal(false);
    setNewSalary({ teacherId: '', allowances: 200, deductions: 50, payMonth: 'July 2026' });
    triggerToast(`Salary slip issued for ${targetTeacher.name} ($${netVal.toFixed(2)}).`);
  };

  const handleMarkSalaryPaid = (slipId: string) => {
    setSalarySlips(salarySlips.map(slip => {
      if (slip.id === slipId) {
        return {
          ...slip,
          status: 'paid',
          paidDate: new Date().toISOString().split('T')[0],
          paymentMethod: 'Direct Bank Transfer'
        };
      }
      return slip;
    }));
    triggerToast('Salary marked as PAID/Processed.');
  };

  const handleDeleteSalarySlip = (slipId: string) => {
    if (confirm('Are you sure you want to delete this salary slip?')) {
      setSalarySlips(salarySlips.filter(slip => slip.id !== slipId));
      triggerToast('Salary slip removed.');
    }
  };

  // --- ATTENDANCE HANDLERS ---
  const handleMarkAttendanceSingle = (studentId: string, currentStatus: 'present' | 'absent' | 'late') => {
    const existingRecIndex = attendance.findIndex(a => a.studentId === studentId && a.date === attendanceDate);
    
    if (existingRecIndex > -1) {
      // Modify
      const updated = [...attendance];
      updated[existingRecIndex].status = currentStatus;
      setAttendance(updated);
    } else {
      // Create
      const s = students.find(stud => stud.id === studentId);
      if (!s) return;
      const created: AttendanceRecord = {
        id: `AT-${100 + attendance.length + 1}`,
        date: attendanceDate,
        studentId: s.id,
        studentName: s.name,
        gradeClass: s.gradeClass,
        status: currentStatus
      };
      setAttendance([...attendance, created]);
    }
  };

  // --- ANNOUNCEMENT HANDLERS ---
  const [newAnn, setNewAnn] = useState({
    title: '', content: '', category: 'academic', targetAudience: 'all'
  });

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Announcement = {
      id: `ANN-${String(announcements.length + 1).padStart(3, '0')}`,
      title: newAnn.title,
      content: newAnn.content,
      date: new Date().toISOString().split('T')[0],
      category: newAnn.category as any,
      targetAudience: newAnn.targetAudience as any,
      senderName: 'Principal Office (Admin)'
    };
    setAnnouncements([created, ...announcements]);
    setShowAddAnnouncementModal(false);
    setNewAnn({ title: '', content: '', category: 'academic', targetAudience: 'all' });
    triggerToast('Broadcasting Announcement live.');
  };

  // --- TIMETABLE HANDLERS ---
  const [newTimeSlot, setNewTimeSlot] = useState({
    day: 'Monday', period: 1, subject: 'Mathematics', teacherName: 'Dr. Sarah Jenkins', room: 'Room 301', gradeClass: 'Grade 10-A'
  });

  const handleCreateTimeSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const times = [
      '',
      '08:30 AM - 09:20 AM',
      '09:20 AM - 10:10 AM',
      '10:30 AM - 11:20 AM',
      '11:20 AM - 12:10 PM',
      '01:00 PM - 01:50 PM',
      '01:50 PM - 02:40 PM'
    ];

    const created: TimetableEntry = {
      id: `T-${Date.now()}`,
      day: newTimeSlot.day as any,
      period: Number(newTimeSlot.period),
      time: times[Number(newTimeSlot.period)] || '08:30 AM',
      subject: newTimeSlot.subject,
      teacherName: newTimeSlot.teacherName,
      room: newTimeSlot.room,
      gradeClass: newTimeSlot.gradeClass
    };

    setTimetable([...timetable, created]);
    setShowAddTimetableModal(false);
    triggerToast(`Mapped timetable slot for ${created.subject}`);
  };

  // --- GRADING / EXAM RESULT HANDLERS ---
  const [newGrade, setNewGrade] = useState({
    studentId: '', examType: 'Midterm', subject: 'Mathematics', marksObtained: 85, maxMarks: 100
  });

  const handleCreateGrade = (e: React.FormEvent) => {
    e.preventDefault();
    const stud = students.find(s => s.id === newGrade.studentId);
    if (!stud) return alert('Invalid Student');

    const score = Number(newGrade.marksObtained);
    const max = Number(newGrade.maxMarks);
    const percentage = (score / max) * 100;
    
    let gradeChar = 'F';
    if (percentage >= 90) gradeChar = 'A+';
    else if (percentage >= 80) gradeChar = 'A';
    else if (percentage >= 70) gradeChar = 'B+';
    else if (percentage >= 60) gradeChar = 'B';
    else if (percentage >= 50) gradeChar = 'C';
    else if (percentage >= 40) gradeChar = 'D';

    const created: ExamResult = {
      id: `ER-${String(examResults.length + 1).padStart(3, '0')}`,
      studentId: stud.id,
      studentName: stud.name,
      gradeClass: stud.gradeClass,
      examType: newGrade.examType as any,
      subject: newGrade.subject,
      marksObtained: score,
      maxMarks: max,
      grade: gradeChar
    };

    setExamResults([created, ...examResults]);
    setShowAddGradeModal(false);
    triggerToast(`Added marks for ${stud.name}`);
  };


  // --- ANALYTICS DATA GENERATORS FOR RECHARTS ---
  const attendanceChartData = [
    { name: 'Mon', attendanceRate: 94 },
    { name: 'Tue', attendanceRate: 96 },
    { name: 'Wed', attendanceRate: 91 },
    { name: 'Thu', attendanceRate: 95 },
    { name: 'Fri', attendanceRate: 92 },
  ];

  const feeBalanceData = [
    { name: 'Gr 9', Paid: 2200, Outstanding: 1100 },
    { name: 'Gr 10', Paid: 4500, Outstanding: 1250 },
    { name: 'Gr 11', Paid: 3800, Outstanding: 0 },
    { name: 'Gr 12', Paid: 5100, Outstanding: 1500 },
  ];

  const studentGrowthData = [
    { year: '2022', count: 480 },
    { year: '2023', count: 590 },
    { year: '2024', count: 720 },
    { year: '2025', count: 890 },
    { year: '2026', count: 1050 },
  ];


  const isOperationalTab = activeTab !== 'schools' && activeTab !== 'users';
  const showSelectSchoolPlaceholder = user.role === 'super_admin' && !activeSchoolId && isOperationalTab;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      
      {/* Toast Alert floating */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-600 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-2xl border border-indigo-400 flex items-center gap-3 animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* SIDEBAR NAVIGATION PANEL */}
      <aside className="w-64 bg-slate-900/40 border-r border-slate-900/80 p-6 hidden md:flex flex-col justify-between">
        <div className="space-y-8">
          {/* Brand/School Identity */}
          <div className="flex items-center gap-2.5">
            {schoolSettings?.logo ? (
              <img src={schoolSettings.logo} alt="Logo" className="w-9 h-9 rounded-xl object-cover border border-slate-800" />
            ) : (
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
            )}
            <div>
              <div className="text-sm font-black text-white truncate max-w-[150px]" title={schoolSettings?.name || 'SGM Elite Academy'}>
                {schoolSettings?.name || 'SGM Elite Academy'}
              </div>
              <div className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">School ERP System</div>
            </div>
          </div>

          {/* Nav menu links */}
          <nav className="space-y-0.5 overflow-y-auto max-h-[70vh] pr-1">
            {[
              { id: 'overview', label: 'Dashboard Home', icon: ClipboardCheck },
              ...(user.role === 'super_admin' ? [
                { id: 'schools', label: 'SaaS Schools', icon: Landmark },
                { id: 'users', label: 'User Accounts', icon: Shield }
              ] : []),
              { id: 'classes', label: 'Classes & Sections', icon: Layers },
              { id: 'students', label: 'Students Directory', icon: GraduationCap },
              { id: 'teachers', label: 'Teachers Register', icon: Users },
              { id: 'staff', label: 'Staff', icon: Users },
              { id: 'attendance', label: 'Mark Attendance', icon: ClipboardCheck },
              { id: 'fees', label: 'Fees & Finance', icon: CreditCard },
              { id: 'exams', label: 'Grades & Exams', icon: BookOpen },
              { id: 'timetable', label: 'Timetable Builder', icon: Calendar },
              { id: 'homework', label: 'Daily Homework', icon: ClipboardList },
              { id: 'library', label: 'Library Catalog', icon: Landmark },
              { id: 'facilities', label: 'School Facilities', icon: Truck },
              { id: 'announcements', label: 'Announcements', icon: Megaphone },
              { id: 'certificates', label: 'Certificates & ID', icon: Award },
              { id: 'reports', label: 'Audit Reports', icon: FileSpreadsheet },
            ].map((menu) => {
              const Icon = menu.icon;
              const isActive = activeTab === menu.id;
              return (
                <button
                  key={menu.id}
                  type="button"
                  id={`side-nav-${menu.id}`}
                  onClick={() => setActiveTab(menu.id as TabType)}
                  className={`w-full flex items-center gap-3 py-2.5 px-3.5 rounded-xl text-left text-xs font-bold transition-all ${
                    isActive 
                      ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/10' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{menu.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Identity Info Bottom */}
        <div className="border-t border-slate-800/60 pt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img 
              src={user.avatarUrl} 
              alt="Avatar" 
              className="w-9 h-9 rounded-xl border border-slate-800 object-cover" 
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-200 truncate max-w-[110px]" title={user.name}>{user.name}</div>
              <div className="text-[9px] text-slate-400 truncate max-w-[110px]" title={user.email}>{user.email}</div>
              <div className="text-[9px] text-emerald-400 font-bold capitalize">{user.role}</div>
            </div>
          </div>
          <button
            type="button"
            id="side-btn-logout"
            onClick={onLogout}
            className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-900 rounded-lg transition-colors shrink-0"
            title="Sign out of ERP"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MAIN VIEWPORT AND HEADERS */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Header toolbar */}
        <header className="h-16 border-b border-slate-900/80 px-6 flex items-center justify-between bg-slate-950/40">
          
          <div className="flex items-center gap-4">
            {/* Mobile Nav Switch Tab Selector (Dropdown fallback) */}
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as TabType)}
              id="mobile-tab-select"
              className="md:hidden block bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold px-3 py-1.5 text-slate-200 focus:outline-none"
            >
              <option value="overview">Dashboard Home</option>
              {user.role === 'super_admin' && <option value="schools">SaaS Schools</option>}
              {user.role === 'super_admin' && <option value="users">User Accounts</option>}
              <option value="students">Students</option>
              <option value="teachers">Teachers</option>
              <option value="attendance">Mark Attendance</option>
              <option value="fees">Fees</option>
              <option value="exams">Grades & Exams</option>
              <option value="timetable">Timetable Builder</option>
              <option value="announcements">Announcements</option>
            </select>

            <h1 className="text-sm font-bold text-slate-300 hidden md:block">
              Institutional Console &rsaquo; <span className="text-white capitalize">{activeTab}</span>
            </h1>
          </div>

          {user.role === 'super_admin' && activeSchoolId && schoolSettings && (
            <div className="hidden lg:flex items-center gap-3 bg-indigo-500/10 border border-indigo-500/20 px-4 py-1.5 rounded-full text-[11px] font-bold text-indigo-400">
              <Landmark className="w-3.5 h-3.5" />
              <span>Active Tenant: {schoolSettings.name}</span>
              <button
                type="button"
                onClick={() => {
                  setActiveSchoolId('');
                  setActiveTab('schools');
                }}
                className="ml-2 bg-indigo-600 hover:bg-indigo-500 text-white px-2 py-0.5 rounded-full text-[9px] transition-colors"
              >
                Change School
              </button>
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] text-slate-400">
              <CalendarDays className="w-3.5 h-3.5 text-indigo-400" />
              <span>Session: July 2026</span>
            </div>

            <div className="relative">
              <button 
                type="button" 
                id="header-notif-btn"
                className="p-2 border border-slate-900 bg-slate-900/40 hover:bg-slate-900 text-slate-400 hover:text-white rounded-xl relative"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full" />
              </button>
            </div>

            {/* Mobile profile signout trigger */}
            <button
              type="button"
              id="header-logout-btn"
              onClick={onLogout}
              className="md:hidden p-2 text-slate-400 hover:text-white bg-slate-900 rounded-xl"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </header>

        {/* COMPONENT ROUTER PANEL */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* ======================================= */}
          {/* SAAS MULTI-SCHOOLS MANAGEMENT TAB (SUPER ADMIN ONLY) */}
          {/* ======================================= */}
          {activeTab === 'schools' && user.role === 'super_admin' && (
            <SaaSSchoolsModule 
              saasStats={saasStats}
              saasLoading={saasLoading}
              onRefresh={fetchSaasData}
              onManageSchool={(schoolId) => {
                setActiveSchoolId(schoolId);
                setActiveTab('overview');
              }}
              triggerToast={(msg) => {
                setToastMessage(msg);
                setTimeout(() => setToastMessage(''), 4000);
              }}
            />
          )}

          {/* ======================================= */}
          {/* USER MANAGEMENT TAB (SUPER ADMIN ONLY) */}
          {/* ======================================= */}
          {activeTab === 'users' && (
            <UserManagement currentUser={user} />
          )}

          {showSelectSchoolPlaceholder ? (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center bg-slate-900/10 border border-slate-900 rounded-3xl max-w-xl mx-auto my-12">
              <div className="p-4 bg-indigo-600/15 text-indigo-400 rounded-2xl border border-indigo-500/10 mb-6">
                <Landmark className="w-10 h-10 animate-pulse" />
              </div>
              <h3 className="text-lg font-black text-white">No Tenant School Selected</h3>
              <p className="text-xs text-slate-400 mt-2.5 max-w-sm leading-relaxed">
                You are currently logged in as a Global SaaS Super Admin. Please select a school workspace from the <strong>SaaS Schools</strong> tab to view and manage its operational data (students, finances, attendance, etc.).
              </p>
              <button 
                type="button"
                onClick={() => setActiveTab('schools')}
                className="mt-6 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors shadow-lg shadow-indigo-600/15"
              >
                Navigate to SaaS Schools Directory
              </button>
            </div>
          ) : (
            <>
              {/* ======================================= */}
              {/* 1. OVERVIEW DASHBOARD HOME */}
              {/* ======================================= */}
              {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {[
                  { label: 'Total Students', value: students.length, suffix: 'Active', icon: GraduationCap, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/15' },
                  { label: 'Faculty Staff', value: teachers.length, suffix: 'Fulltime', icon: Users, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/15' },
                  { label: 'Invoices Cleared', value: `${invoices.filter(i => i.status === 'paid').length}/${invoices.length}`, suffix: 'Billing Ratio', icon: CreditCard, color: 'text-amber-400 bg-amber-500/10 border-amber-500/15' },
                  { label: 'Global Attendance', value: '93.6%', suffix: 'Average Weekly', icon: ClipboardCheck, color: 'text-pink-400 bg-pink-500/10 border-pink-500/15' },
                ].map((st, i) => {
                  const Icon = st.icon;
                  return (
                    <div key={i} className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-slate-500 block">{st.label}</span>
                        <span className="text-2xl md:text-3xl font-black text-white">{st.value}</span>
                        <span className="text-[10px] text-slate-400 font-medium block">{st.suffix}</span>
                      </div>
                      <div className={`p-3 rounded-xl border ${st.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Graphical Analysis with Recharts */}
              <div className="grid lg:grid-cols-2 gap-6">
                
                {/* 1. Fee Collection Balance */}
                <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">Fee Invoices Breakdown ($)</h3>
                      <p className="text-[11px] text-slate-500">Collected vs Outstanding by Grade Class</p>
                    </div>
                    <span className="text-xs font-bold text-indigo-400">$6,850.00 Total</span>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={feeBalanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }} />
                        <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />
                        <Bar dataKey="Paid" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Outstanding" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2. Global Attendance Rate */}
                <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">School Attendance Trend</h3>
                      <p className="text-[11px] text-slate-500">Percentage recorded over the last 5 days</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-400">93.6% Mean</span>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={attendanceChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={11} domain={[80, 100]} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }} />
                        <Area type="monotone" dataKey="attendanceRate" name="Attendance %" stroke="#10b981" fillOpacity={1} fill="url(#colorRate)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* Bento Row: Student Growth + Recent Announcements */}
              <div className="grid lg:grid-cols-3 gap-6">
                
                {/* Growth Chart */}
                <div className="lg:col-span-1 bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">Student Growth</h3>
                    <p className="text-[11px] text-slate-500">Cumulative enrollment over years</p>
                  </div>
                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={studentGrowthData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="year" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px', fontSize: '10px' }} />
                        <Line type="monotone" dataKey="count" name="Enrolled" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Announcement Widget */}
                <div className="lg:col-span-2 bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">Notice Board Bulletins</h3>
                      <p className="text-[11px] text-slate-500">Latest active school board announcements</p>
                    </div>
                    <button
                      type="button"
                      id="overview-bulletin-link"
                      onClick={() => setActiveTab('announcements')}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
                    >
                      View All Notice
                    </button>
                  </div>

                  <div className="space-y-3 max-h-48 overflow-y-auto">
                    {announcements.slice(0, 3).map((ann) => (
                      <div key={ann.id} className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl flex items-start gap-3">
                        <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg mt-0.5">
                          <Megaphone className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-slate-100 truncate">{ann.title}</span>
                            <span className="text-[9px] text-slate-500 flex-shrink-0">{ann.date}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{ann.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* BRANDING EDITOR PANEL FOR SCHOOL ADMINS */}
              {(user.role === 'admin' || user.role === 'super_admin' || user.role === 'principal') && schoolSettings && (
                <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <Settings className="w-4 h-4 text-indigo-400" />
                      School Identity & Custom Branding Settings
                    </h3>
                    <p className="text-[11px] text-slate-500">Configure your custom school portal name, address details, and logo URL.</p>
                  </div>

                  <form 
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        const res = await authFetch('/api/school/settings', {
                          method: 'PUT',
                          body: JSON.stringify(schoolSettings),
                        });
                        if (res.ok) {
                          const updated = await getJsonResponse(res);
                          setSchoolSettings(updated.school);
                          triggerToast('School branding and profile updated successfully!');
                        } else {
                          triggerToast('Failed to update school settings');
                        }
                      } catch (err) {
                        triggerToast('Error saving branding settings');
                      }
                    }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4"
                  >
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">School Portal Name</label>
                      <input
                        type="text"
                        value={schoolSettings.name || ''}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, name: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Branding Logo Image URL</label>
                      <input
                        type="text"
                        value={schoolSettings.logo || ''}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, logo: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Website URL</label>
                      <input
                        type="text"
                        value={schoolSettings.website || ''}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, website: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contact Email Address</label>
                      <input
                        type="email"
                        value={schoolSettings.email || ''}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, email: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">School Physical Address</label>
                      <textarea
                        value={schoolSettings.address || ''}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, address: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                        rows={2}
                        placeholder="Full registered postal address of the institution"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Principal / Headmaster Name</label>
                      <input
                        type="text"
                        value={schoolSettings.principalName || ''}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, principalName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                        placeholder="e.g. Dr. Devendra Mishra"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Active Academic Session</label>
                      <input
                        type="text"
                        value={schoolSettings.academicSession || '2026-2027'}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, academicSession: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                        placeholder="e.g. 2026-2027"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Currency Symbol & Code</label>
                      <input
                        type="text"
                        value={schoolSettings.currency || '₹ INR'}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, currency: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                        placeholder="₹ INR"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Standard Timezone</label>
                      <input
                        type="text"
                        value={schoolSettings.timezone || 'Asia/Kolkata'}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, timezone: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                        placeholder="Asia/Kolkata"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Primary Language</label>
                      <input
                        type="text"
                        value={schoolSettings.language || 'English'}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, language: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                        placeholder="e.g. English, Hindi"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Affiliation / School Board</label>
                      <input
                        type="text"
                        value={schoolSettings.schoolBoard || 'CBSE'}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, schoolBoard: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                        placeholder="e.g. CBSE, ICSE"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">School Registration Number</label>
                      <input
                        type="text"
                        value={schoolSettings.registrationNumber || ''}
                        onChange={(e) => setSchoolSettings({ ...schoolSettings, registrationNumber: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                        placeholder="e.g. SGM/REG/2026-05"
                      />
                    </div>
                    <div className="flex items-end gap-2 md:col-span-2">
                      <button
                        type="submit"
                        className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs py-2 rounded-xl transition shadow-lg shadow-indigo-600/10 cursor-pointer"
                      >
                        Save Settings
                      </button>
                    </div>
                  </form>

                  {/* BACKUP & RESTORE UTILITIES */}
                  <div className="border-t border-slate-800 pt-4 mt-2 space-y-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-300">System Backup & Recovery</h4>
                      <p className="text-[10px] text-slate-500 font-semibold">Instantly save the entire single-school ERP database locally, or load an existing offline ledger file.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={handleSystemBackup}
                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
                      >
                        Backup DB (.json)
                      </button>
                      <label className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold text-xs rounded-xl transition cursor-pointer relative">
                        Restore DB
                        <input
                          type="file"
                          accept=".json"
                          onChange={handleSystemRestore}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}


          {/* ======================================= */}
          {/* 2. STUDENTS ROSTER (CRUD SYSTEM) */}
          {/* ======================================= */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              
              {/* Controls bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-4 rounded-2xl">
                
                {/* Search / Filters */}
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      id="search-students"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search name, roll no, id..."
                      className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-slate-500" />
                    <select
                      value={studentFilterClass}
                      onChange={(e) => setStudentFilterClass(e.target.value)}
                      id="filter-students-class"
                      className="bg-slate-900 border border-slate-800 rounded-xl text-xs px-3 py-2 text-slate-300 focus:outline-none"
                    >
                      <option value="All">All Classes</option>
                      <option value="Grade 9-A">Grade 9-A</option>
                      <option value="Grade 10-A">Grade 10-A</option>
                      <option value="Grade 11-B">Grade 11-B</option>
                      <option value="Grade 12-A">Grade 12-A</option>
                    </select>
                  </div>

                </div>

                {/* Add Student button */}
                <button
                  type="button"
                  id="btn-add-student-modal"
                  onClick={() => setShowAddStudentModal(true)}
                  className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register New Student</span>
                </button>

              </div>

              {/* Roster Table */}
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-900 text-[10px] uppercase tracking-wider text-slate-500 bg-slate-950/20">
                        <th className="py-4 px-6 font-bold">Student ID / Name</th>
                        <th className="py-4 px-4 font-bold">Grade Class</th>
                        <th className="py-4 px-4 font-bold">Roll No</th>
                        <th className="py-4 px-4 font-bold">Parent Liaison</th>
                        <th className="py-4 px-4 font-bold">Fee Status</th>
                        <th className="py-4 px-4 font-bold">Status</th>
                        <th className="py-4 px-6 text-right font-bold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/60 text-xs">
                      {students
                        .filter(s => {
                          const matchesSearch = s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
                                                s.id.toLowerCase().includes(studentSearch.toLowerCase()) || 
                                                s.rollNo.includes(studentSearch);
                          const matchesClass = studentFilterClass === 'All' || s.gradeClass === studentFilterClass;
                          return matchesSearch && matchesClass;
                        })
                        .map((s) => (
                          <tr key={s.id} className="hover:bg-slate-900/20 transition-colors">
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/15 text-indigo-400 font-bold flex items-center justify-center text-xs flex-shrink-0">
                                  {s.name.charAt(0)}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-200 truncate">{s.name}</div>
                                  <div className="text-[10px] text-slate-500 font-mono">{s.id}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-slate-300 font-medium">{s.gradeClass}</td>
                            <td className="py-4 px-4 text-slate-400 font-mono">{s.rollNo}</td>
                            <td className="py-4 px-4">
                              <div className="text-slate-300">{s.parentName}</div>
                              <div className="text-[10px] text-slate-500">{s.phone}</div>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                s.feeStatus === 'paid' ? 'bg-emerald-500/10 text-emerald-400' :
                                s.feeStatus === 'pending' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                              }`}>
                                {s.feeStatus}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`w-2 h-2 rounded-full inline-block ${s.status === 'active' ? 'bg-emerald-500' : 'bg-slate-500'}`} />
                              <span className="text-slate-400 ml-2 font-medium capitalize">{s.status}</span>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  id={`btn-edit-student-${s.id}`}
                                  onClick={() => setEditingStudent(s)}
                                  className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
                                  title="Edit Profile"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  id={`btn-delete-student-${s.id}`}
                                  onClick={() => handleDeleteStudent(s.id)}
                                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                                  title="Dismiss Student"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}


          {/* ======================================= */}
          {/* 3. EDUCATORS ROSTER */}
          {/* ======================================= */}
          {activeTab === 'teachers' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-4 rounded-2xl">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    id="search-teachers"
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                    placeholder="Search name, department, id..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="button"
                  id="btn-add-teacher-modal"
                  onClick={() => setShowAddTeacherModal(true)}
                  className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Educator</span>
                </button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {teachers
                  .filter(t => t.name.toLowerCase().includes(teacherSearch.toLowerCase()) || t.subject.toLowerCase().includes(teacherSearch.toLowerCase()))
                  .map((t) => (
                    <div key={t.id} className="bg-slate-900/30 border border-slate-900 rounded-2xl p-6 relative overflow-hidden group">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 bg-indigo-500/10 border border-indigo-500/15 rounded-xl text-indigo-400 font-bold flex items-center justify-center text-sm flex-shrink-0">
                            {t.name.split(' ').pop()?.charAt(0) || 'T'}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-extrabold text-slate-100 truncate text-sm">{t.name}</h3>
                            <p className="text-[10px] text-indigo-400 font-bold">{t.designation}</p>
                          </div>
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono">{t.id}</span>
                      </div>

                      <div className="border-t border-slate-800/60 pt-4 space-y-2 text-xs text-slate-400">
                        <div className="flex justify-between">
                          <span>Department Subject</span>
                          <span className="font-bold text-slate-300">{t.subject}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Qualifications</span>
                          <span className="font-bold text-slate-300 truncate max-w-[150px]">{t.qualification}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Joined School</span>
                          <span className="font-bold text-slate-300">{t.joiningDate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Contact Link</span>
                          <span className="text-slate-300 truncate max-w-[180px] font-medium">{t.email}</span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}


          {/* ======================================= */}
          {/* 4. MARK ATTENDANCE VIEW */}
          {/* ======================================= */}
          {activeTab === 'attendance' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-4 rounded-2xl">
                
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-bold uppercase">Class:</span>
                    <select
                      value={selectedClassForAttendance}
                      onChange={(e) => setSelectedClassForAttendance(e.target.value)}
                      id="select-attendance-class"
                      className="bg-slate-900 border border-slate-800 rounded-xl text-xs px-3 py-2 text-slate-300 focus:outline-none"
                    >
                      <option value="Grade 9-A">Grade 9-A</option>
                      <option value="Grade 10-A">Grade 10-A</option>
                      <option value="Grade 11-B">Grade 11-B</option>
                      <option value="Grade 12-A">Grade 12-A</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-bold uppercase">Date:</span>
                    <input
                      type="date"
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                      id="select-attendance-date"
                      className="bg-slate-900 border border-slate-800 rounded-xl text-xs px-3 py-1.5 text-slate-300 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  id="btn-save-attendance-toast"
                  onClick={() => triggerToast(`Attendance sheet saved for ${selectedClassForAttendance}!`)}
                  className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Lock & Commit Sheet</span>
                </button>

              </div>

              {/* Roster list for marking attendance */}
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-900 flex justify-between items-center text-xs bg-slate-950/20">
                  <span className="font-bold text-slate-400">Student Roll Call</span>
                  <span className="text-[10px] text-slate-500">Clicking options immediately marks database status</span>
                </div>

                <div className="divide-y divide-slate-900/60">
                  {students
                    .filter(stud => stud.gradeClass === selectedClassForAttendance)
                    .map((s) => {
                      const record = attendance.find(a => a.studentId === s.id && a.date === attendanceDate);
                      const currentStatus = record ? record.status : 'unmarked';

                      return (
                        <div key={s.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-900/10">
                          
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono text-slate-500 w-6">{s.rollNo}</span>
                            <div>
                              <div className="font-bold text-slate-200 text-xs">{s.name}</div>
                              <div className="text-[10px] text-slate-500 font-mono">{s.id}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {[
                              { label: 'Present', val: 'present', activeCol: 'bg-emerald-600 text-white border-transparent' },
                              { label: 'Absent', val: 'absent', activeCol: 'bg-rose-600 text-white border-transparent' },
                              { label: 'Late', val: 'late', activeCol: 'bg-amber-600 text-white border-transparent' }
                            ].map((opt) => {
                              const isSelected = currentStatus === opt.val;
                              return (
                                <button
                                  key={opt.val}
                                  type="button"
                                  id={`btn-attend-${s.id}-${opt.val}`}
                                  onClick={() => handleMarkAttendanceSingle(s.id, opt.val as any)}
                                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                    isSelected 
                                      ? opt.activeCol
                                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>

                        </div>
                      );
                    })}

                  {students.filter(stud => stud.gradeClass === selectedClassForAttendance).length === 0 && (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No registered students found in class: {selectedClassForAttendance}
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}


          {/* ======================================= */}
          {/* 5. FEES, FINANCE & PAYROLL HUB */}
          {/* ======================================= */}
          {activeTab === 'fees' && (() => {
            const totalSalariesPayroll = salarySlips.reduce((sum, s) => sum + s.netSalary, 0);
            const totalSalariesPaid = salarySlips.filter(s => s.status === 'paid').reduce((sum, s) => sum + s.netSalary, 0);
            const totalSalariesPending = totalSalariesPayroll - totalSalariesPaid;
            const pendingSalariesCount = salarySlips.filter(s => s.status !== 'paid').length;

            return (
              <div className="space-y-6">
                
                {/* Switcher to preserve educator payroll */}
                <div className="flex bg-slate-900/40 p-1 rounded-2xl border border-slate-900 max-w-md">
                  <button
                    onClick={() => setFeesViewMode('student_fees')}
                    className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all ${
                      feesViewMode === 'student_fees'
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Student Fees & Billing
                  </button>
                  <button
                    onClick={() => setFeesViewMode('teacher_salaries')}
                    className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all relative ${
                      feesViewMode === 'teacher_salaries'
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Educator Salaries & Payroll
                    {pendingSalariesCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse" />
                    )}
                  </button>
                </div>

                {feesViewMode === 'student_fees' ? (
                  <FeesModule 
                    user={user} 
                    students={students} 
                    triggerToast={triggerToast} 
                  />
                ) : (
                  <div className="space-y-6 animate-fade-in">
                    
                    {/* Educator Salary Metrics */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
                        <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Total Payroll Released</span>
                        <div className="text-xl font-black text-white">${totalSalariesPayroll.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        <div className="text-[10px] text-indigo-400 font-medium">Issued to educator staff</div>
                      </div>

                      <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
                        <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Payroll Disbursed</span>
                        <div className="text-xl font-black text-emerald-400">${totalSalariesPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        <div className="text-[10px] text-slate-400 font-medium">
                          {totalSalariesPayroll > 0 ? Math.round((totalSalariesPaid / totalSalariesPayroll) * 100) : 100}% payout rate
                        </div>
                      </div>

                      <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
                        <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Pending Disbursal</span>
                        <div className="text-xl font-black text-amber-400">${totalSalariesPending.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        <div className="text-[10px] text-slate-400 font-medium">{pendingSalariesCount} educators outstanding</div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-4 rounded-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-slate-500 font-bold uppercase">Payment Status:</span>
                        <select
                          value={salaryStatusFilter}
                          onChange={(e) => setSalaryStatusFilter(e.target.value)}
                          id="filter-salaries-status"
                          className="bg-slate-900 border border-slate-800 rounded-xl text-xs px-3 py-2 text-slate-300 focus:outline-none"
                        >
                          <option value="All">All Payrolls</option>
                          <option value="paid">Paid Only</option>
                          <option value="pending">Pending Only</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        id="btn-add-salary-modal"
                        onClick={() => setShowAddSalaryModal(true)}
                        className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Issue New Salary Slip</span>
                      </button>
                    </div>

                    <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-900 text-[10px] uppercase tracking-wider text-slate-500 bg-slate-950/20">
                              <th className="py-4 px-6 font-bold">Payroll Slip No</th>
                              <th className="py-4 px-4 font-bold">Educator Name</th>
                              <th className="py-4 px-4 font-bold">Pay Month</th>
                              <th className="py-4 px-4 font-bold">Base Salary</th>
                              <th className="py-4 px-4 font-bold">Allowances</th>
                              <th className="py-4 px-4 font-bold">Deductions</th>
                              <th className="py-4 px-4 font-bold">Net Salary</th>
                              <th className="py-4 px-4 font-bold">Status</th>
                              <th className="py-4 px-6 text-right font-bold">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-900/60 text-xs">
                            {salarySlips
                              .filter(slip => salaryStatusFilter === 'All' || slip.status === salaryStatusFilter)
                              .map((slip) => (
                                <tr key={slip.id} className="hover:bg-slate-900/20 transition-colors">
                                  <td className="py-4 px-6 font-mono font-bold text-slate-200">{slip.slipNo}</td>
                                  <td className="py-4 px-4">
                                    <div className="font-bold text-slate-300">{slip.teacherName}</div>
                                    <div className="text-[10px] text-slate-500 font-mono">{slip.teacherId}</div>
                                  </td>
                                  <td className="py-4 px-4 text-slate-400 font-medium">{slip.payMonth}</td>
                                  <td className="py-4 px-4 text-slate-400 font-mono">${slip.baseSalary.toFixed(2)}</td>
                                  <td className="py-4 px-4 text-emerald-400 font-mono">+${slip.allowances.toFixed(2)}</td>
                                  <td className="py-4 px-4 text-rose-400 font-mono">-${slip.deductions.toFixed(2)}</td>
                                  <td className="py-4 px-4 font-extrabold text-white font-mono">${slip.netSalary.toFixed(2)}</td>
                                  <td className="py-4 px-4">
                                    <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                      slip.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                                    }`}>
                                      {slip.status}
                                    </span>
                                  </td>
                                  <td className="py-4 px-6 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      {slip.status !== 'paid' && (
                                        <button
                                          type="button"
                                          id={`btn-pay-salary-${slip.id}`}
                                          onClick={() => handleMarkSalaryPaid(slip.id)}
                                          className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500 hover:text-white border border-amber-500/20 text-amber-400 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                                        >
                                          Disburse Net Pay
                                        </button>
                                      )}
                                      {slip.status === 'paid' && (
                                        <span className="text-[10px] text-slate-500 italic mr-2">Disbursed via {slip.paymentMethod}</span>
                                      )}
                                      <button
                                        type="button"
                                        title="Delete Salary Slip"
                                        onClick={() => handleDeleteSalarySlip(slip.id)}
                                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}

                            {salarySlips.length === 0 && (
                              <tr>
                                <td colSpan={9} className="py-8 text-center text-slate-500 italic">No salary slips issued.</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            );
          })()}


          {/* ======================================= */}
          {/* 6. EXAMS & DIGITAL GRADING CARD */}
          {/* ======================================= */}
          {activeTab === 'exams' && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center bg-slate-900/20 border border-slate-900 p-4 rounded-2xl">
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Performance Transcripts</h3>
                  <p className="text-[11px] text-slate-500">Record midterm results and publish grades to student dashboards</p>
                </div>
                
                <button
                  type="button"
                  id="btn-add-grade-modal"
                  onClick={() => setShowAddGradeModal(true)}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log Academic Mark</span>
                </button>
              </div>

              {/* Results table */}
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-900 text-[10px] uppercase tracking-wider text-slate-500 bg-slate-950/20">
                        <th className="py-4 px-6 font-bold">Exam Scope / Term</th>
                        <th className="py-4 px-4 font-bold">Student Name</th>
                        <th className="py-4 px-4 font-bold">Grade Class</th>
                        <th className="py-4 px-4 font-bold">Assessment Subject</th>
                        <th className="py-4 px-4 font-bold">Score Obtained</th>
                        <th className="py-4 px-6 text-right font-bold">Grade Medal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/60 text-xs">
                      {examResults.map((er) => (
                        <tr key={er.id} className="hover:bg-slate-900/20 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-200">{er.examType}</td>
                          <td className="py-4 px-4">
                            <div className="font-medium text-slate-300">{er.studentName}</div>
                            <div className="text-[9px] text-slate-500 font-mono">{er.studentId}</div>
                          </td>
                          <td className="py-4 px-4 text-slate-400">{er.gradeClass}</td>
                          <td className="py-4 px-4 text-slate-300 font-bold">{er.subject}</td>
                          <td className="py-4 px-4">
                            <span className="font-extrabold text-white text-sm">{er.marksObtained}</span>
                            <span className="text-slate-500 text-[11px]"> / {er.maxMarks}</span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <span className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 flex items-center justify-center ml-auto font-black text-xs">
                              {er.grade}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}


          {/* ======================================= */}
          {/* 7. DYNAMIC TIMETABLE BUILDER */}
          {/* ======================================= */}
          {activeTab === 'timetable' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-4 rounded-2xl">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 font-sans">Conflict-Free Timetable Builder</h3>
                  <p className="text-[11px] text-slate-500">Currently mapping schedule grids for Grade classes.</p>
                </div>

                <button
                  type="button"
                  id="btn-add-timetable-modal"
                  onClick={() => setShowAddTimetableModal(true)}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Timetable Slot</span>
                </button>
              </div>

              {/* Grid representation */}
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-6">
                
                {/* Visual grid */}
                <div className="space-y-4">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => {
                    const dailySlots = timetable.filter(t => t.day === day && t.gradeClass === 'Grade 10-A');
                    
                    return (
                      <div key={day} className="grid grid-cols-12 gap-3 items-center">
                        {/* Day heading column */}
                        <div className="col-span-12 lg:col-span-2">
                          <span className="text-xs font-black text-slate-300 uppercase tracking-widest">{day}</span>
                        </div>

                        {/* Slots container */}
                        <div className="col-span-12 lg:col-span-10 grid grid-cols-1 md:grid-cols-4 gap-3">
                          {dailySlots.sort((a,b) => a.period - b.period).map((slot) => (
                            <div key={slot.id} className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl relative hover:border-indigo-500/40 transition-colors">
                              <div className="flex justify-between items-center text-[9px] text-indigo-400 font-bold mb-1">
                                <span>Period {slot.period}</span>
                                <span className="font-mono text-slate-500 text-[8px]">{slot.room}</span>
                              </div>
                              <div className="text-xs font-extrabold text-slate-100 truncate">{slot.subject}</div>
                              <div className="text-[9px] text-slate-400 mt-0.5 truncate">{slot.teacherName}</div>
                              <div className="text-[8px] text-slate-500 mt-1 font-mono">{slot.time}</div>
                            </div>
                          ))}

                          {dailySlots.length === 0 && (
                            <div className="p-3 border border-dashed border-slate-800/80 rounded-xl text-center text-[10px] text-slate-600 col-span-4">
                              No slots scheduled
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-800/60 pt-4 flex items-center gap-2 text-[10px] text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Timetable view shown is default mapped for <b>Grade 10-A</b>. Adjust mappings using form dialog above.</span>
                </div>

              </div>

            </div>
          )}


          {/* ======================================= */}
          {/* 8. ANNOUNCEMENTS BULLETINS */}
          {/* ======================================= */}
          {activeTab === 'announcements' && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center bg-slate-900/20 border border-slate-900 p-4 rounded-2xl">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 font-sans">Administrative Notice Broadcasts</h3>
                  <p className="text-[11px] text-slate-500">Draft urgent alerts or reminders for students, staff and parents.</p>
                </div>

                <button
                  type="button"
                  id="btn-add-ann-modal"
                  onClick={() => setShowAddAnnouncementModal(true)}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10"
                >
                  <Megaphone className="w-4 h-4" />
                  <span>Post Announcement</span>
                </button>
              </div>

              {/* Feed lists */}
              <div className="space-y-4">
                {announcements.map((ann) => (
                  <div key={ann.id} className="bg-slate-900/30 border border-slate-900 rounded-2xl p-6 space-y-4 relative overflow-hidden group">
                    
                    {/* Visual Tag */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                          ann.category === 'academic' ? 'bg-indigo-500/10 text-indigo-400' :
                          ann.category === 'event' ? 'bg-emerald-500/10 text-emerald-400' :
                          ann.category === 'holiday' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {ann.category}
                        </span>

                        <span className="text-slate-500 text-[10px]">&bull;</span>
                        
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          Audience: <span className="text-indigo-400">{ann.targetAudience}</span>
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-500 font-mono font-bold flex items-center gap-1">
                        <span>Posted on:</span>
                        <span>{ann.date}</span>
                      </div>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-100 leading-tight">
                      {ann.title}
                    </h3>

                    <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                      {ann.content}
                    </p>

                    <div className="border-t border-slate-800/60 pt-3 flex items-center justify-between text-[10px] text-slate-500">
                      <span>Sender: <b>{ann.senderName}</b></span>
                      <span className="font-mono text-[9px]">{ann.id}</span>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ======================================= */}
          {/* 9. CLASSES & SECTIONS */}
          {/* ======================================= */}
          {activeTab === 'classes' && (
            <ClassSectionModule students={students} triggerToast={triggerToast} />
          )}

          {/* ======================================= */}
          {/* 10. STAFF ROSTER */}
          {/* ======================================= */}
          {activeTab === 'staff' && (
            <StaffModule triggerToast={triggerToast} currentUserRole={user.role} />
          )}

          {/* ======================================= */}
          {/* 11. DAILY HOMEWORK */}
          {/* ======================================= */}
          {activeTab === 'homework' && (
            <HomeworkModule triggerToast={triggerToast} currentUserRole={user.role} currentUserName={user.username} />
          )}

          {/* ======================================= */}
          {/* 12. LIBRARY CATALOG */}
          {/* ======================================= */}
          {activeTab === 'library' && (
            <LibraryModule triggerToast={triggerToast} currentUserRole={user.role} />
          )}

          {/* ======================================= */}
          {/* 13. FACILITIES & LOGISTICS */}
          {/* ======================================= */}
          {activeTab === 'facilities' && (
            <FacilityManagementModule triggerToast={triggerToast} currentUserRole={user.role} />
          )}

          {/* ======================================= */}
          {/* 14. CERTIFICATES & ID CARD MAKER */}
          {/* ======================================= */}
          {activeTab === 'certificates' && (
            <CertificatesModule students={students} triggerToast={triggerToast} />
          )}

          {/* ======================================= */}
          {/* 15. AUDIT REPORTS & LEDGERS */}
          {/* ======================================= */}
          {activeTab === 'reports' && (
            <ReportsModule students={students} triggerToast={triggerToast} />
          )}

            </>
          )}

        </div>
      </main>


      {/* ======================================= */}
      {/* DIALOG FORM MODALS (FLOATING POPUPS) */}
      {/* ======================================= */}

      {/* 1. Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Register Student Profile</h3>
              <button onClick={() => setShowAddStudentModal(false)} className="text-slate-500 hover:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleCreateStudent} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Student Full Name</label>
                  <input
                    type="text"
                    required
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                    placeholder="Alexander Wright"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Assigned Class Room</label>
                  <select
                    value={newStudent.gradeClass}
                    onChange={(e) => setNewStudent({ ...newStudent, gradeClass: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Grade 9-A">Grade 9-A</option>
                    <option value="Grade 10-A">Grade 10-A</option>
                    <option value="Grade 11-B">Grade 11-B</option>
                    <option value="Grade 12-A">Grade 12-A</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Gender</label>
                  <select
                    value={newStudent.gender}
                    onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Student Private Email</label>
                  <input
                    type="email"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                    placeholder="alexander@school.edu"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Parent Liaison Name</label>
                  <input
                    type="text"
                    required
                    value={newStudent.parentName}
                    onChange={(e) => setNewStudent({ ...newStudent, parentName: e.target.value })}
                    placeholder="Robert Wright"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Parent Contact Phone</label>
                  <input
                    type="text"
                    required
                    value={newStudent.parentPhone}
                    onChange={(e) => setNewStudent({ ...newStudent, parentPhone: e.target.value })}
                    placeholder="+1 (555) 234-5670"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Residential Address</label>
                <input
                  type="text"
                  value={newStudent.address}
                  onChange={(e) => setNewStudent({ ...newStudent, address: e.target.value })}
                  placeholder="742 Evergreen Terrace, Springfield"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                id="btn-create-student-submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-white transition-colors cursor-pointer"
              >
                Register Student File
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Editing Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Edit Student Profile ({editingStudent.id})</h3>
              <button onClick={() => setEditingStudent(null)} className="text-slate-500 hover:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleUpdateStudent} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Student Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.name}
                    onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Assigned Class Room</label>
                  <select
                    value={editingStudent.gradeClass}
                    onChange={(e) => setEditingStudent({ ...editingStudent, gradeClass: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Grade 9-A">Grade 9-A</option>
                    <option value="Grade 10-A">Grade 10-A</option>
                    <option value="Grade 11-B">Grade 11-B</option>
                    <option value="Grade 12-A">Grade 12-A</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Parent Liaison Name</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.parentName}
                    onChange={(e) => setEditingStudent({ ...editingStudent, parentName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Parent Phone</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.parentPhone}
                    onChange={(e) => setEditingStudent({ ...editingStudent, parentPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Status</label>
                  <select
                    value={editingStudent.status}
                    onChange={(e) => setEditingStudent({ ...editingStudent, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Tuition Fee Status</label>
                  <select
                    value={editingStudent.feeStatus}
                    onChange={(e) => setEditingStudent({ ...editingStudent, feeStatus: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                id="btn-update-student-submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-white transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Add Teacher Modal */}
      {showAddTeacherModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Register Faculty Member</h3>
              <button onClick={() => setShowAddTeacherModal(false)} className="text-slate-500 hover:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleCreateTeacher} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Educator Full Name</label>
                <input
                  type="text"
                  required
                  value={newTeacher.name}
                  onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                  placeholder="Prof. Daniel Radcliffe"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Primary Subject</label>
                  <select
                    value={newTeacher.subject}
                    onChange={(e) => setNewTeacher({ ...newTeacher, subject: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="English Literature">English Literature</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Academic Designation</label>
                  <input
                    type="text"
                    required
                    value={newTeacher.designation}
                    onChange={(e) => setNewTeacher({ ...newTeacher, designation: e.target.value })}
                    placeholder="Senior Physics Lecturer"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Qualification degree</label>
                  <input
                    type="text"
                    required
                    value={newTeacher.qualification}
                    onChange={(e) => setNewTeacher({ ...newTeacher, qualification: e.target.value })}
                    placeholder="M.Sc. in Physics"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Contact Phone</label>
                  <input
                    type="text"
                    required
                    value={newTeacher.phone}
                    onChange={(e) => setNewTeacher({ ...newTeacher, phone: e.target.value })}
                    placeholder="+1 (555) 123-0000"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="btn-create-teacher-submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-white cursor-pointer"
              >
                Hire & Register Educator
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Add Invoice Modal */}
      {showAddInvoiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Issue Student Invoice</h3>
              <button onClick={() => setShowAddInvoiceModal(false)} className="text-slate-500 hover:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleCreateInvoice} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Target Student Payer</label>
                <select
                  value={newInvoice.studentId}
                  onChange={(e) => setNewInvoice({ ...newInvoice, studentId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                  required
                >
                  <option value="">-- Choose student roster --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.gradeClass})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Invoice Bill Amount ($)</label>
                  <input
                    type="number"
                    required
                    value={newInvoice.amount}
                    onChange={(e) => setNewInvoice({ ...newInvoice, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Payment Due Date</label>
                  <input
                    type="date"
                    required
                    value={newInvoice.dueDate}
                    onChange={(e) => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="btn-create-invoice-submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-white cursor-pointer"
              >
                Publish Tuition Invoice
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3.5. Add Salary Slip Modal */}
      {showAddSalaryModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Issue Educator Salary Slip</h3>
              <button onClick={() => setShowAddSalaryModal(false)} className="text-slate-500 hover:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleCreateSalarySlip} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Target Educator</label>
                <select
                  value={newSalary.teacherId}
                  onChange={(e) => setNewSalary({ ...newSalary, teacherId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                  required
                >
                  <option value="">-- Choose educator --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.designation})</option>
                  ))}
                </select>
              </div>

              {newSalary.teacherId && (() => {
                const selectedTch = teachers.find(t => t.id === newSalary.teacherId);
                const baseS = selectedTch?.baseSalary || 3500;
                const netS = baseS + Number(newSalary.allowances) - Number(newSalary.deductions);
                return (
                  <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/80 space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Base Salary:</span>
                      <span className="font-bold text-slate-300">${baseS.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-400">
                      <span>Allowances:</span>
                      <span>+${Number(newSalary.allowances).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-rose-400">
                      <span>Deductions:</span>
                      <span>-${Number(newSalary.deductions).toFixed(2)}</span>
                    </div>
                    <div className="border-t border-slate-800 pt-1.5 flex justify-between font-bold text-white">
                      <span>Estimated Net Salary:</span>
                      <span className="text-indigo-400">${netS.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Allowances ($)</label>
                  <input
                    type="number"
                    required
                    value={newSalary.allowances}
                    onChange={(e) => setNewSalary({ ...newSalary, allowances: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Deductions ($)</label>
                  <input
                    type="number"
                    required
                    value={newSalary.deductions}
                    onChange={(e) => setNewSalary({ ...newSalary, deductions: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Pay Cycle Month</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. July 2026"
                  value={newSalary.payMonth}
                  onChange={(e) => setNewSalary({ ...newSalary, payMonth: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                />
              </div>

              <button
                type="submit"
                id="btn-create-salary-submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-white cursor-pointer"
              >
                Publish & Issue Salary Slip
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Add Announcement Modal */}
      {showAddAnnouncementModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Broadcast Live Announcement</h3>
              <button onClick={() => setShowAddAnnouncementModal(false)} className="text-slate-500 hover:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleCreateAnnouncement} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Bulletin Title</label>
                <input
                  type="text"
                  required
                  value={newAnn.title}
                  onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })}
                  placeholder="e.g. Mandatory Assembly on Friday"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Category Type</label>
                  <select
                    value={newAnn.category}
                    onChange={(e) => setNewAnn({ ...newAnn, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  >
                    <option value="academic">Academic</option>
                    <option value="event">Campus Event</option>
                    <option value="holiday">Holiday Breath</option>
                    <option value="exam">Grades / Exams</option>
                    <option value="general">General Broadcast</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Target Audience Group</label>
                  <select
                    value={newAnn.targetAudience}
                    onChange={(e) => setNewAnn({ ...newAnn, targetAudience: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  >
                    <option value="all">All Groups</option>
                    <option value="teachers">Teachers Only</option>
                    <option value="students">Students Only</option>
                    <option value="parents">Parents Only</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Announcement Content Description</label>
                <textarea
                  required
                  rows={4}
                  value={newAnn.content}
                  onChange={(e) => setNewAnn({ ...newAnn, content: e.target.value })}
                  placeholder="Draft detailed school bulletins here..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                id="btn-create-ann-submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-white cursor-pointer"
              >
                Broadcast Notice Live
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. Add Timetable Modal */}
      {showAddTimetableModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Schedule Class Period</h3>
              <button onClick={() => setShowAddTimetableModal(false)} className="text-slate-500 hover:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleCreateTimeSlot} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Assigned Class Room</label>
                  <select
                    value={newTimeSlot.gradeClass}
                    onChange={(e) => setNewTimeSlot({ ...newTimeSlot, gradeClass: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  >
                    <option value="Grade 10-A">Grade 10-A</option>
                    <option value="Grade 12-A">Grade 12-A</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Day Of Week</label>
                  <select
                    value={newTimeSlot.day}
                    onChange={(e) => setNewTimeSlot({ ...newTimeSlot, day: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Class Period Sequence</label>
                  <select
                    value={newTimeSlot.period}
                    onChange={(e) => setNewTimeSlot({ ...newTimeSlot, period: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  >
                    <option value={1}>Period 1 (08:30 AM)</option>
                    <option value={2}>Period 2 (09:20 AM)</option>
                    <option value={3}>Period 3 (10:30 AM)</option>
                    <option value={4}>Period 4 (11:20 AM)</option>
                    <option value={5}>Period 5 (01:00 PM)</option>
                    <option value={6}>Period 6 (01:50 PM)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">School Room No</label>
                  <input
                    type="text"
                    required
                    value={newTimeSlot.room}
                    onChange={(e) => setNewTimeSlot({ ...newTimeSlot, room: e.target.value })}
                    placeholder="Room 304"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Subject Topic</label>
                  <input
                    type="text"
                    required
                    value={newTimeSlot.subject}
                    onChange={(e) => setNewTimeSlot({ ...newTimeSlot, subject: e.target.value })}
                    placeholder="Chemistry"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Assigned Teacher</label>
                  <input
                    type="text"
                    required
                    value={newTimeSlot.teacherName}
                    onChange={(e) => setNewTimeSlot({ ...newTimeSlot, teacherName: e.target.value })}
                    placeholder="Mrs. Evelyn Reed"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="btn-create-timeslot-submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-white cursor-pointer"
              >
                Commit Timetable Slot
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. Add Grade Modal */}
      {showAddGradeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log Student Grade Marks</h3>
              <button onClick={() => setShowAddGradeModal(false)} className="text-slate-500 hover:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleCreateGrade} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Choose Student Roster</label>
                <select
                  value={newGrade.studentId}
                  onChange={(e) => setNewGrade({ ...newGrade, studentId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                  required
                >
                  <option value="">-- Choose student roster --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.gradeClass})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Exam Scope Term</label>
                  <select
                    value={newGrade.examType}
                    onChange={(e) => setNewGrade({ ...newGrade, examType: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  >
                    <option value="Midterm">Midterm</option>
                    <option value="Final Term">Final Term</option>
                    <option value="Unit Test">Unit Test</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Assessment Subject</label>
                  <select
                    value={newGrade.subject}
                    onChange={(e) => setNewGrade({ ...newGrade, subject: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="English Literature">English Literature</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Score Obtained</label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100}
                    value={newGrade.marksObtained}
                    onChange={(e) => setNewGrade({ ...newGrade, marksObtained: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Max Marks</label>
                  <input
                    type="number"
                    required
                    value={newGrade.maxMarks}
                    onChange={(e) => setNewGrade({ ...newGrade, maxMarks: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                    disabled
                  />
                </div>
              </div>

              <button
                type="submit"
                id="btn-create-grade-submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-white cursor-pointer"
              >
                Log Exam Mark Transcript
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedInvoiceForSlip && (
        <PrintableFeeSlipModal
          invoice={selectedInvoiceForSlip}
          onClose={() => setSelectedInvoiceForSlip(null)}
        />
      )}

    </div>
  );
}
