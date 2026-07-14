import React, { useState } from 'react';
import { 
  BookOpen, 
  ClipboardCheck, 
  Calendar, 
  Megaphone, 
  LogOut, 
  CheckCircle, 
  Plus, 
  MapPin, 
  Clock, 
  ShieldAlert,
  CreditCard
} from 'lucide-react';
import { 
  Student, 
  Teacher, 
  TimetableEntry, 
  ExamResult, 
  AttendanceRecord, 
  Announcement, 
  AppUser,
  SalarySlip
} from '../types';
import { 
  mockStudents, 
  mockTeachers, 
  mockTimetables, 
  mockExamResults, 
  mockAttendanceRecords, 
  mockAnnouncements,
  mockSalarySlips
} from '../mockData';

interface TeacherPortalProps {
  user: AppUser;
  onLogout: () => void;
}

type TabType = 'timetable' | 'attendance' | 'grading' | 'announcements' | 'payroll';

export default function TeacherPortal({ user, onLogout }: TeacherPortalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('timetable');
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [timetable, setTimetable] = useState<TimetableEntry[]>(mockTimetables);
  const [examResults, setExamResults] = useState<ExamResult[]>(mockExamResults);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(mockAttendanceRecords);
  const [announcements, setAnnouncements] = useState<Announcement[]>(mockAnnouncements);
  const [salarySlips, setSalarySlips] = useState<SalarySlip[]>(mockSalarySlips);

  const [attendanceDate, setAttendanceDate] = useState('2026-07-13');
  const [selectedClass, setSelectedClass] = useState('Grade 10-A');
  const [toast, setToast] = useState('');

  // Grading states
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('English Literature');
  const [marksObtained, setMarksObtained] = useState(85);
  const [examType, setExamType] = useState<'Midterm' | 'Final Term' | 'Unit Test'>('Midterm');

  // Announcement state
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState<'academic' | 'event' | 'general'>('academic');

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleMarkAttendanceSingle = (studentId: string, currentStatus: 'present' | 'absent' | 'late') => {
    const existingIndex = attendance.findIndex(a => a.studentId === studentId && a.date === attendanceDate);
    
    if (existingIndex > -1) {
      const updated = [...attendance];
      updated[existingIndex].status = currentStatus;
      setAttendance(updated);
    } else {
      const s = students.find(stud => stud.id === studentId);
      if (!s) return;
      const created: AttendanceRecord = {
        id: `AT-${Date.now()}`,
        date: attendanceDate,
        studentId: s.id,
        studentName: s.name,
        gradeClass: s.gradeClass,
        status: currentStatus
      };
      setAttendance([...attendance, created]);
    }
  };

  const handlePublishGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return alert('Select a student');

    const stud = students.find(s => s.id === selectedStudentId);
    if (!stud) return;

    let gradeChar = 'F';
    if (marksObtained >= 90) gradeChar = 'A+';
    else if (marksObtained >= 80) gradeChar = 'A';
    else if (marksObtained >= 70) gradeChar = 'B+';
    else if (marksObtained >= 60) gradeChar = 'B';
    else if (marksObtained >= 50) gradeChar = 'C';

    const created: ExamResult = {
      id: `ER-${Date.now()}`,
      studentId: stud.id,
      studentName: stud.name,
      gradeClass: stud.gradeClass,
      examType: examType,
      subject: selectedSubject,
      marksObtained: Number(marksObtained),
      maxMarks: 100,
      grade: gradeChar
    };

    setExamResults([created, ...examResults]);
    setSelectedStudentId('');
    setMarksObtained(85);
    triggerToast(`Published Grade ${gradeChar} for ${stud.name}`);
  };

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return alert('Fill all fields');

    const created: Announcement = {
      id: `ANN-${Date.now()}`,
      title: annTitle,
      content: annContent,
      date: new Date().toISOString().split('T')[0],
      category: annCategory,
      targetAudience: 'all',
      senderName: user.name
    };

    setAnnouncements([created, ...announcements]);
    setAnnTitle('');
    setAnnContent('');
    triggerToast('Announcement shared with the school campus!');
  };

  // Filter Teacher's specific schedule
  const myTimetable = timetable.filter(t => t.teacherName.includes(user.name) || t.teacherName === 'Miss Clara Oswald');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      
      {/* Toast Alert */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-2xl border border-emerald-400 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-5 h-5" />
          <span>{toast}</span>
        </div>
      )}

      {/* Side bar */}
      <aside className="w-64 bg-slate-900/40 border-r border-slate-900/80 p-6 hidden md:flex flex-col justify-between">
        <div className="space-y-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-black text-white">Faculty Gateway</div>
              <div className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Teacher Portal</div>
            </div>
          </div>

          <nav className="space-y-1">
            {[
              { id: 'timetable', label: 'My Teaching Schedule', icon: Calendar },
              { id: 'attendance', label: 'Mark Attendance', icon: ClipboardCheck },
              { id: 'grading', label: 'Student Gradebook', icon: BookOpen },
              { id: 'announcements', label: 'Campus Bulletins', icon: Megaphone },
              { id: 'payroll', label: 'My Payroll & Payslips', icon: CreditCard }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  id={`teacher-tab-btn-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`w-full flex items-center gap-3 py-2.5 px-3.5 rounded-xl text-left text-xs font-bold transition-all ${
                    isActive 
                      ? 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/10' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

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
              <div className="text-[9px] text-emerald-400 font-bold">Educator</div>
            </div>
          </div>
          <button
            type="button"
            id="teacher-btn-logout"
            onClick={onLogout}
            className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-900 rounded-lg shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 min-w-0 flex flex-col">
        
        {/* Top Header */}
        <header className="h-16 border-b border-slate-900/80 px-6 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-3">
            {/* Mobile Tab Selector */}
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as TabType)}
              id="mobile-teacher-tab-select"
              className="md:hidden block bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold px-3 py-1.5 text-slate-200 focus:outline-none"
            >
              <option value="timetable">My Schedule</option>
              <option value="attendance">Attendance Mark</option>
              <option value="grading">Student Gradebook</option>
              <option value="announcements">Campus Bulletins</option>
              <option value="payroll">My Payroll & Payslips</option>
            </select>
            
            <h1 className="text-sm font-bold text-slate-300 hidden md:block">
              Educator Console &rsaquo; <span className="text-white capitalize">{activeTab}</span>
            </h1>
          </div>

          <div className="text-xs text-slate-400 font-medium">
            Welcome, <span className="text-white font-bold">{user.name}</span>
          </div>
        </header>

        {/* View panels */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* 1. TEACHING TIMETABLE */}
          {activeTab === 'timetable' && (
            <div className="space-y-6">
              <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-100">My Classes & Curriculum</h3>
                  <p className="text-[11px] text-slate-400">Weekly roster mapped to your credentials</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {myTimetable.map((slot) => (
                    <div key={slot.id} className="p-4 bg-slate-900/50 border border-slate-800 rounded-2xl flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-widest">{slot.day}</span>
                        <h4 className="text-sm font-bold text-slate-100">{slot.subject}</h4>
                        <div className="flex items-center gap-4 text-[10px] text-slate-400 pt-1">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-indigo-400" /> {slot.time}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-pink-400" /> {slot.room}</span>
                        </div>
                      </div>
                      <span className="bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg text-[10px] font-bold text-slate-300">{slot.gradeClass}</span>
                    </div>
                  ))}

                  {myTimetable.length === 0 && (
                    <div className="p-8 border border-dashed border-slate-800 rounded-xl text-center text-xs text-slate-500 col-span-2">
                      No scheduled periods found.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. ATTENDANCE WORKSPACE */}
          {activeTab === 'attendance' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-4 rounded-2xl">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 font-bold uppercase">Target Class:</span>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    id="teacher-attendance-class"
                    className="bg-slate-900 border border-slate-800 rounded-xl text-xs px-3 py-2 text-slate-300 focus:outline-none"
                  >
                    <option value="Grade 10-A">Grade 10-A</option>
                    <option value="Grade 11-B">Grade 11-B</option>
                    <option value="Grade 12-A">Grade 12-A</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 font-bold uppercase">Date:</span>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    id="teacher-attendance-date"
                    className="bg-slate-900 border border-slate-800 rounded-xl text-xs px-3 py-1.5 text-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              {/* Roster */}
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-900 flex justify-between items-center text-xs bg-slate-950/20">
                  <span className="font-bold text-slate-400">Class Roll Call ({selectedClass})</span>
                  <button
                    type="button"
                    id="btn-teacher-lock-attendance"
                    onClick={() => triggerToast('Daily attendance log sealed.')}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 font-bold text-[10px] text-white rounded-lg cursor-pointer"
                  >
                    Seal Class Log
                  </button>
                </div>

                <div className="divide-y divide-slate-900/60">
                  {students
                    .filter(stud => stud.gradeClass === selectedClass)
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
                                  id={`teacher-attend-${s.id}-${opt.val}`}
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
                </div>
              </div>

            </div>
          )}

          {/* 3. STUDENT GRADING CARD PUBLISHER */}
          {activeTab === 'grading' && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              
              <div className="lg:col-span-5 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Publish Grade Marks</h3>
                  <p className="text-[11px] text-slate-400">Lock marks onto direct term transcripts</p>
                </div>

                <form onSubmit={handlePublishGrade} className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-medium">Select Student Payer</label>
                    <select
                      value={selectedStudentId}
                      onChange={(e) => setSelectedStudentId(e.target.value)}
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
                        value={examType}
                        onChange={(e) => setExamType(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                      >
                        <option value="Midterm">Midterm</option>
                        <option value="Final Term">Final Term</option>
                        <option value="Unit Test">Unit Test</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-400 font-medium">Subject Module</label>
                      <input
                        type="text"
                        value={selectedSubject}
                        disabled
                        className="w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-slate-500 font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 font-medium">Score Obtained (0 - 100)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      max={100}
                      value={marksObtained}
                      onChange={(e) => setMarksObtained(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                    />
                  </div>

                  <button
                    type="submit"
                    id="btn-teacher-publish-grade-submit"
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Commit Academic Grade
                  </button>
                </form>
              </div>

              {/* Live transcript review */}
              <div className="lg:col-span-7 bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-900 bg-slate-950/20 text-xs font-bold text-slate-400">
                  Published Grade Marks (Live History)
                </div>
                
                <div className="divide-y divide-slate-900/60 text-xs">
                  {examResults.map((er) => (
                    <div key={er.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-900/10">
                      <div>
                        <div className="font-bold text-slate-200">{er.studentName}</div>
                        <div className="text-[10px] text-slate-500">{er.examType} &bull; {er.subject}</div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="font-extrabold text-white">{er.marksObtained}</span>
                          <span className="text-[10px] text-slate-500"> / {er.maxMarks}</span>
                        </div>
                        <span className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-black">
                          {er.grade}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* 4. CAMPUS BULLETINS NOTICE */}
          {activeTab === 'announcements' && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              
              <div className="lg:col-span-5 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Broadcast Campus Notice</h3>
                  <p className="text-[11px] text-slate-400">Post notifications instantly on parent/student dashboards</p>
                </div>

                <form onSubmit={handlePublishAnnouncement} className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-medium">Notice Title</label>
                    <input
                      type="text"
                      required
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      placeholder="e.g. Bring Physics Workbooks tomorrow"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 font-medium">Category Type</label>
                    <select
                      value={annCategory}
                      onChange={(e) => setAnnCategory(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                    >
                      <option value="academic">Academic / Homework</option>
                      <option value="event">Campus Event</option>
                      <option value="general">General Advisory</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 font-medium">Content Body</label>
                    <textarea
                      required
                      rows={4}
                      value={annContent}
                      onChange={(e) => setAnnContent(e.target.value)}
                      placeholder="Enter detailed notice specifications here..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 resize-none focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    id="btn-teacher-publish-ann-submit"
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl cursor-pointer"
                  >
                    Broadcast Bulletin Notice
                  </button>
                </form>
              </div>

              {/* Notices list */}
              <div className="lg:col-span-7 space-y-4">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-5 bg-slate-900/40 border border-slate-900 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400">
                        {ann.category}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{ann.date}</span>
                    </div>

                    <h4 className="font-extrabold text-slate-100 text-sm leading-tight">{ann.title}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{ann.content}</p>
                    <div className="text-[9px] text-slate-500 pt-2 border-t border-slate-900">
                      Author: <span className="text-slate-400 font-bold">{ann.senderName}</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* 5. MY PAYROLL & PAYSLIPS */}
          {activeTab === 'payroll' && (() => {
            const currentTeacherRecord = mockTeachers.find(t => t.email === user.email) || mockTeachers[2]; // fallback to Oswald
            const teacherSlips = salarySlips.filter(s => s.teacherId === currentTeacherRecord?.id);
            const totalEarned = teacherSlips.filter(s => s.status === 'paid').reduce((sum, s) => sum + s.netSalary, 0);
            const pendingSlipsCount = teacherSlips.filter(s => s.status === 'pending').length;

            return (
              <div className="space-y-6">
                
                {/* 1. PAYROLL OVERVIEW HEADER */}
                <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-900 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-white">Educator Payroll Dashboard</h3>
                    <p className="text-xs text-slate-400">View salary structures, allowances, deductions, and historic monthly payslips.</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-4">
                    <div className="px-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                      <div className="text-[10px] text-slate-500 font-bold uppercase">Contract Base Salary</div>
                      <div className="text-lg font-black text-emerald-400">${(currentTeacherRecord?.baseSalary || 3500).toFixed(2)}<span className="text-[10px] text-slate-500 font-medium">/mo</span></div>
                    </div>
                    <div className="px-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                      <div className="text-[10px] text-slate-500 font-bold uppercase">Total Disbursed (YTD)</div>
                      <div className="text-lg font-black text-white">${totalEarned.toFixed(2)}</div>
                    </div>
                  </div>
                </div>

                {/* 2. HISTORY LIST AND INTERACTIVE PAYSLIP VIEW */}
                <div className="grid lg:grid-cols-12 gap-6">
                  {/* Payslips table */}
                  <div className="lg:col-span-8 bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                    <div className="p-4 border-b border-slate-900 bg-slate-950/20 flex justify-between items-center">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Payslip History</h4>
                      {pendingSlipsCount > 0 && (
                        <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold rounded-lg animate-pulse">
                          {pendingSlipsCount} Pending Payout
                        </span>
                      )}
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-900 text-[10px] uppercase text-slate-500 bg-slate-950/10 font-bold">
                            <th className="py-4 px-6">Slip Ref</th>
                            <th className="py-4 px-4">Pay Month</th>
                            <th className="py-4 px-4">Net Salary</th>
                            <th className="py-4 px-4">Status</th>
                            <th className="py-4 px-6 text-right font-bold">Receipt</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900/60">
                          {teacherSlips.map((slip) => (
                            <tr key={slip.id} className="hover:bg-slate-900/15 transition-colors">
                              <td className="py-4 px-6 font-mono font-bold text-slate-200">{slip.slipNo}</td>
                              <td className="py-4 px-4 text-slate-400 font-medium">{slip.payMonth}</td>
                              <td className="py-4 px-4 font-extrabold text-white">${slip.netSalary.toFixed(2)}</td>
                              <td className="py-4 px-4">
                                <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                  slip.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                                }`}>
                                  {slip.status}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-right">
                                <button
                                  type="button"
                                  onClick={() => alert(`Payslip receipt generated for month ${slip.payMonth}:\n\nSlip Ref: ${slip.slipNo}\nTeacher: ${slip.teacherName}\nBase Salary: $${slip.baseSalary}\nAllowances: $${slip.allowances}\nDeductions: $${slip.deductions}\nNet Disbursed: $${slip.netSalary}\nStatus: ${slip.status.toUpperCase()}`)}
                                  className="px-2.5 py-1 bg-slate-900 border border-slate-800 hover:text-white text-slate-400 text-[10px] font-bold rounded-lg cursor-pointer"
                                >
                                  Invoice PDF
                                </button>
                              </td>
                            </tr>
                          ))}

                          {teacherSlips.length === 0 && (
                            <tr>
                              <td colSpan={5} className="py-8 text-center text-slate-500 italic">No payslips issued yet.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Salary Structure Info */}
                  <div className="lg:col-span-4 bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Institutional Terms</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">Understanding your standard benefits package</p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="p-3 bg-slate-900/40 rounded-xl space-y-1">
                        <div className="font-bold text-slate-300">Basic Allowance</div>
                        <p className="text-[11px] text-slate-400">Health insurance stipend and professional development bonus, credited monthly.</p>
                      </div>

                      <div className="p-3 bg-slate-900/40 rounded-xl space-y-1">
                        <div className="font-bold text-slate-300">Standard Deductions</div>
                        <p className="text-[11px] text-slate-400">Statutory pension contributions and state educational tax withholdings.</p>
                      </div>

                      <div className="p-3 bg-slate-900/40 rounded-xl space-y-1 border border-slate-800">
                        <div className="font-bold text-slate-300">Direct Deposit</div>
                        <p className="text-[11px] text-slate-400">Released automatically on the last banking day of each calendar month cycle.</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            );
          })()}

        </div>

      </main>

    </div>
  );
}
