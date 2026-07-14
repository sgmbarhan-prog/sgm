import React, { useState } from 'react';
import { 
  GraduationCap, 
  Calendar, 
  CreditCard, 
  ClipboardCheck, 
  Megaphone, 
  LogOut, 
  CheckCircle, 
  Clock, 
  MapPin, 
  HelpCircle,
  FileText,
  Printer
} from 'lucide-react';
import PrintableFeeSlipModal from './PrintableFeeSlipModal';
import { 
  Student, 
  TimetableEntry, 
  ExamResult, 
  AttendanceRecord, 
  Announcement, 
  FeeInvoice,
  AppUser 
} from '../types';
import { 
  mockStudents, 
  mockTimetables, 
  mockExamResults, 
  mockAttendanceRecords, 
  mockAnnouncements,
  mockInvoices
} from '../mockData';

interface StudentPortalProps {
  user: AppUser;
  onLogout: () => void;
}

type TabType = 'transcript' | 'timetable' | 'attendance' | 'billing' | 'bulletins';

export default function StudentPortal({ user, onLogout }: StudentPortalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('transcript');
  
  // LIVE STATES
  const [invoices, setInvoices] = useState<FeeInvoice[]>(mockInvoices);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(mockAttendanceRecords);
  const [examResults, setExamResults] = useState<ExamResult[]>(mockExamResults);

  // Modal payment simulation
  const [payingInvoice, setPayingInvoice] = useState<FeeInvoice | null>(null);
  const [selectedInvoiceForSlip, setSelectedInvoiceForSlip] = useState<FeeInvoice | null>(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [toast, setToast] = useState('');

  // Target Student binding (Alexander Wright)
  const targetStudentId = 'STU-1001';
  const studentProfile = mockStudents.find(s => s.id === targetStudentId)!;
  const gradeClass = studentProfile.gradeClass; // Grade 10-A

  // Filters
  const myInvoices = invoices.filter(inv => inv.studentId === targetStudentId);
  const myAttendance = attendance.filter(att => att.studentId === targetStudentId);
  const myGrades = examResults.filter(g => g.studentId === targetStudentId);
  const mySchedule = mockTimetables.filter(t => t.gradeClass === gradeClass);

  // Calculations
  const presentCount = myAttendance.filter(a => a.status === 'present').length;
  const lateCount = myAttendance.filter(a => a.status === 'late').length;
  const absentCount = myAttendance.filter(a => a.status === 'absent').length;
  const totalAttDays = myAttendance.length;
  const attendancePercentage = totalAttDays > 0 ? Math.round(((presentCount + (lateCount * 0.5)) / totalAttDays) * 100) : 100;

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice) return;

    setPaymentProcessing(true);
    setTimeout(() => {
      setInvoices(invoices.map(inv => {
        if (inv.id === payingInvoice.id) {
          return {
            ...inv,
            status: 'paid',
            paidDate: new Date().toISOString().split('T')[0],
            paymentMethod: 'Visa Debit (Stripe SaaS Pay)'
          };
        }
        return inv;
      }));

      setPaymentProcessing(false);
      setPayingInvoice(null);
      triggerToast('Tuition Fees settled. Invoice updated to PAID!');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      
      {/* Toast Alert */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-indigo-600 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-2xl border border-indigo-400 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Side nav */}
      <aside className="w-64 bg-slate-900/40 border-r border-slate-900/80 p-6 hidden md:flex flex-col justify-between">
        <div className="space-y-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-black text-white">Student Hub</div>
              <div className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Portal Gateway</div>
            </div>
          </div>

          <nav className="space-y-1">
            {[
              { id: 'transcript', label: 'Report Cards', icon: FileText },
              { id: 'timetable', label: 'My Class Schedule', icon: Calendar },
              { id: 'attendance', label: 'Attendance History', icon: ClipboardCheck },
              { id: 'billing', label: 'Billing & Tuition', icon: CreditCard },
              { id: 'bulletins', label: 'Notice bulletins', icon: Megaphone }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  id={`student-tab-btn-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`w-full flex items-center gap-3 py-2.5 px-3.5 rounded-xl text-left text-xs font-bold transition-all ${
                    isActive 
                      ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/10' 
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
              <div className="text-[9px] text-indigo-400 font-bold">{studentProfile.gradeClass}</div>
            </div>
          </div>
          <button
            type="button"
            id="student-btn-logout"
            onClick={onLogout}
            className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-900 rounded-lg shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 min-w-0 flex flex-col">
        
        {/* Header toolbar */}
        <header className="h-16 border-b border-slate-900/80 px-6 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-3">
            {/* Mobile Tab dropdown */}
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as TabType)}
              id="mobile-student-tab-select"
              className="md:hidden block bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold px-3 py-1.5 text-slate-200 focus:outline-none"
            >
              <option value="transcript">Report Cards</option>
              <option value="timetable">Class Schedule</option>
              <option value="attendance">Attendance History</option>
              <option value="billing">Billing & Tuition</option>
              <option value="bulletins">Notice Bulletins</option>
            </select>

            <h1 className="text-sm font-bold text-slate-300 hidden md:block">
              Student Hub &rsaquo; <span className="text-white capitalize">{activeTab}</span>
            </h1>
          </div>

          <div className="text-xs text-slate-400 font-medium">
            Authorized Account: <span className="text-white font-bold">{studentProfile.name}</span>
          </div>
        </header>

        {/* Viewport */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* 1. REPORT CARD TRANSCRIPT */}
          {activeTab === 'transcript' && (
            <div className="space-y-6">
              
              <div className="bg-gradient-to-r from-indigo-500/10 to-blue-500/10 border border-indigo-500/20 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-white">July Term Grading Report</h2>
                  <p className="text-xs text-slate-400">Academic session grades processed by department heads.</p>
                </div>

                <div className="flex items-center gap-4 text-xs font-bold">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                    <span className="text-slate-500">CGPA Average: </span>
                    <span className="text-emerald-400">3.94 / 4.0</span>
                  </div>
                </div>
              </div>

              {/* Roster of grades */}
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-900 bg-slate-950/20 text-xs font-bold text-slate-400">
                  Detailed Academic Transcripts
                </div>

                <div className="divide-y divide-slate-900/60">
                  {myGrades.map((g) => (
                    <div key={g.id} className="p-5 flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest">{g.examType} Assessment</span>
                        <h4 className="text-sm font-extrabold text-slate-100">{g.subject}</h4>
                        <div className="text-[11px] text-slate-400">
                          Marks Obtained: <span className="text-white font-bold">{g.marksObtained}</span> / {g.maxMarks}
                        </div>
                      </div>

                      <span className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 font-black flex items-center justify-center text-sm">
                        {g.grade}
                      </span>
                    </div>
                  ))}

                  {myGrades.length === 0 && (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No published results files found.
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* 2. CLASS TIMETABLE */}
          {activeTab === 'timetable' && (
            <div className="space-y-6">
              <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-100">My Class Schedule Grid ({gradeClass})</h3>
                  <p className="text-[11px] text-slate-400">Weekly roster mapped directly to your grade tier</p>
                </div>

                <div className="space-y-4">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => {
                    const dailySlots = mySchedule.filter(t => t.day === day);
                    
                    return (
                      <div key={day} className="grid grid-cols-12 gap-3 items-center">
                        <div className="col-span-12 lg:col-span-2">
                          <span className="text-xs font-black text-slate-300 uppercase tracking-widest">{day}</span>
                        </div>

                        <div className="col-span-12 lg:col-span-10 grid grid-cols-1 sm:grid-cols-4 gap-3">
                          {dailySlots.sort((a,b) => a.period - b.period).map((slot) => (
                            <div key={slot.id} className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl relative">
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
                              No scheduled classes
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 3. ATTENDANCE HISTORIES */}
          {activeTab === 'attendance' && (
            <div className="space-y-6">
              
              {/* Calculations Box */}
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'Att. Percent', value: `${attendancePercentage}%`, col: 'text-indigo-400' },
                  { label: 'Present Days', value: presentCount, col: 'text-emerald-400' },
                  { label: 'Late Arrives', value: lateCount, col: 'text-amber-400' },
                  { label: 'Absences', value: absentCount, col: 'text-rose-400' }
                ].map((att, i) => (
                  <div key={i} className="bg-slate-900/30 border border-slate-900 p-4 rounded-xl text-center">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">{att.label}</div>
                    <div className={`text-xl font-black ${att.col}`}>{att.value}</div>
                  </div>
                ))}
              </div>

              {/* Day logs list */}
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-900 bg-slate-950/20 text-xs font-bold text-slate-400">
                  Calendar Activity Tracker Log
                </div>

                <div className="divide-y divide-slate-900/60 text-xs">
                  {myAttendance.map((rec) => (
                    <div key={rec.id} className="p-4 flex justify-between items-center">
                      <span className="font-bold text-slate-300 font-mono">{rec.date}</span>
                      
                      <span className={`inline-flex px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                        rec.status === 'present' ? 'bg-emerald-500/10 text-emerald-400' :
                        rec.status === 'late' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {rec.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* 4. BILLING & FEE PORTAL */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-900 bg-slate-950/20 text-xs font-bold text-slate-400">
                  Academic Tuition Bills
                </div>

                <div className="divide-y divide-slate-900/60 text-xs">
                  {myInvoices.map((inv) => (
                    <div key={inv.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-500 text-[10px]">{inv.invoiceNo}</span>
                          <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                            inv.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' :
                            inv.status === 'pending' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {inv.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-extrabold text-slate-100">Tuition Fee Term Balance</h4>
                        <p className="text-[10px] text-slate-400">Due Date: <b>{inv.dueDate}</b></p>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-base font-black text-white">${inv.amount.toFixed(2)}</span>
                        
                        <button
                          type="button"
                          onClick={() => setSelectedInvoiceForSlip(inv)}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-700 hover:text-white flex items-center gap-1.5"
                        >
                          <Printer className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Print Slip</span>
                        </button>

                        {inv.status !== 'paid' && (
                          <button
                            type="button"
                            id={`btn-pay-now-${inv.id}`}
                            onClick={() => setPayingInvoice(inv)}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
                          >
                            Pay Online
                          </button>
                        )}

                        {inv.status === 'paid' && (
                          <div className="text-[10px] text-slate-500 italic text-right">
                            Paid via {inv.paymentMethod} on {inv.paidDate}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. NOTICE BULLETINS */}
          {activeTab === 'bulletins' && (
            <div className="space-y-4">
              {mockAnnouncements
                .filter(ann => ann.targetAudience === 'all' || ann.targetAudience === 'students' || ann.targetAudience === 'parents')
                .map((ann) => (
                  <div key={ann.id} className="p-5 bg-slate-900/40 border border-slate-900 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-indigo-500/10 text-indigo-400">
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
          )}

        </div>
      </main>

      {/* STRIPE PAYMENT SIMULATION DIALOG MODAL */}
      {payingInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Authorize SaaS Payment Gateway</h3>
              <button onClick={() => setPayingInvoice(null)} className="text-slate-500 hover:text-white">&times;</button>
            </div>

            <div className="p-4 bg-indigo-600/15 border border-indigo-500/20 rounded-xl space-y-1">
              <span className="text-slate-400">Payee School Name</span>
              <div className="font-extrabold text-sm text-slate-200">Springfield Preparatory Academy</div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-slate-400 font-mono">{payingInvoice.invoiceNo}</span>
                <span className="text-white font-extrabold">${payingInvoice.amount.toFixed(2)}</span>
              </div>
            </div>

            <form onSubmit={handleProcessPayment} className="space-y-4">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Credit / Debit Card Number</label>
                <input
                  type="text"
                  required
                  placeholder="4111 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull;"
                  defaultValue="4111 2222 3333 4444"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">Expiration Date</label>
                  <input
                    type="text"
                    required
                    placeholder="MM / YY"
                    defaultValue="12 / 29"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-medium">CVV Card Security</label>
                  <input
                    type="text"
                    required
                    placeholder="123"
                    defaultValue="321"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="btn-stripe-pay-submit"
                disabled={paymentProcessing}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-white cursor-pointer transition-colors shadow-lg"
              >
                {paymentProcessing ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
                ) : (
                  `Authorize Payment of $${payingInvoice.amount.toFixed(2)}`
                )}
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
