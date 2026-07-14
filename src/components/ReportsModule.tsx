import React, { useState } from 'react';
import { FileSpreadsheet, Printer, Download, Eye, TrendingUp, DollarSign, Award, Calendar, CheckSquare } from 'lucide-react';
import { Student } from '../types';

interface ReportsModuleProps {
  students: Student[];
  triggerToast: (msg: string) => void;
}

type ReportType = 'students' | 'attendance' | 'fees' | 'collections' | 'results';

export default function ReportsModule({ students, triggerToast }: ReportsModuleProps) {
  const [activeReport, setActiveReport] = useState<ReportType>('students');
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [selectedMonth, setSelectedMonth] = useState<string>('July 2026');

  // Static mock collections logs for reporting
  const collectionsData = [
    { id: 'TXN-901', date: '2026-07-13', name: 'Rahul Gupta', class: 'Class 10', category: 'Tuition Fee', method: 'Cash', amount: 3500 },
    { id: 'TXN-902', date: '2026-07-12', name: 'Sneha Mishra', class: 'Class 10', category: 'Admission Fee', method: 'Cash', amount: 8000 },
    { id: 'TXN-903', date: '2026-07-12', name: 'Aryan Dev', class: 'Class 11', category: 'Tuition Fee', method: 'Cash', amount: 4200 },
    { id: 'TXN-904', date: '2026-07-11', name: 'Meera Sen', class: 'Class 12', category: 'Exam Fee', method: 'Cash', amount: 1500 },
    { id: 'TXN-905', date: '2026-07-10', name: 'Kabir Das', class: 'Class 1', category: 'Tuition Fee', method: 'Cash', amount: 2000 }
  ];

  // Static mock results for reporting
  const resultsData = [
    { rollNo: '01', name: 'Rahul Gupta', class: 'Class 10', math: '92/100', science: '88/100', english: '85/100', status: 'Passed (First Division)' },
    { rollNo: '02', name: 'Sneha Mishra', class: 'Class 10', math: '95/100', science: '94/100', english: '91/100', status: 'Passed (Distinction)' },
    { rollNo: '03', name: 'Kabir Das', class: 'Class 1', math: '78/100', science: '82/100', english: '80/100', status: 'Passed (First Division)' },
    { rollNo: '04', name: 'Aryan Dev', class: 'Class 11', math: '45/100', science: '52/100', english: '60/100', status: 'Passed (Second Division)' }
  ];

  const filteredStudents = selectedClass === 'All' 
    ? students 
    : students.filter(s => s.gradeClass === selectedClass);

  const totalCollected = collectionsData.reduce((sum, item) => sum + item.amount, 0);

  const handlePrint = () => {
    window.print();
    triggerToast(`Printing ${activeReport} ledger...`);
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            School Audit Ledgers & Reports
          </h2>
          <p className="text-xs text-slate-500 font-medium">Generate, filter and print legal ledgers, daily collections, results sheets, and registers.</p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Print Current Ledger
        </button>
      </div>

      {/* Reports Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <button
          onClick={() => setActiveReport('students')}
          className={`p-3 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1.5 ${
            activeReport === 'students' ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Eye className="w-4 h-4" /> Student Directory
        </button>
        <button
          onClick={() => setActiveReport('attendance')}
          className={`p-3 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1.5 ${
            activeReport === 'attendance' ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckSquare className="w-4 h-4" /> Attendance Register
        </button>
        <button
          onClick={() => setActiveReport('fees')}
          className={`p-3 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1.5 ${
            activeReport === 'fees' ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:text-slate-200'
          }`}
        >
          <DollarSign className="w-4 h-4" /> Fee Structures
        </button>
        <button
          onClick={() => setActiveReport('collections')}
          className={`p-3 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1.5 ${
            activeReport === 'collections' ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Cash Collection
        </button>
        <button
          onClick={() => setActiveReport('results')}
          className={`p-3 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1.5 ${
            activeReport === 'results' ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Award className="w-4 h-4" /> Exam Marksheets
        </button>
      </div>

      {/* Dynamic Filters */}
      <div className="flex flex-wrap items-center gap-4 bg-slate-900/30 p-4 rounded-xl border border-slate-900/80">
        <div>
          <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Class wise Filter</label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
          >
            <option value="All">All Classes</option>
            <option value="Class 1">Class 1</option>
            <option value="Class 2">Class 2</option>
            <option value="Class 10">Class 10</option>
            <option value="Class 11">Class 11</option>
            <option value="Class 12">Class 12</option>
          </select>
        </div>

        {activeReport === 'collections' && (
          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Billing Month</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none font-medium"
            >
              <option value="July 2026">July 2026</option>
              <option value="June 2026">June 2026</option>
              <option value="May 2026">May 2026</option>
            </select>
          </div>
        )}
      </div>

      {/* Render Ledger Tables */}
      <div className="border border-slate-900 rounded-xl overflow-hidden bg-slate-900/10 print:bg-white print:text-black">
        <div className="overflow-x-auto">
          {activeReport === 'students' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Admission ID</th>
                  <th className="p-3">Roll No</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Class</th>
                  <th className="p-3">Parent Name</th>
                  <th className="p-3">Contact Mobile</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                {filteredStudents.map((stud) => (
                  <tr key={stud.id} className="hover:bg-slate-900/30">
                    <td className="p-3 font-mono text-indigo-400 font-bold text-[10px]">{stud.id}</td>
                    <td className="p-3 font-mono text-slate-400">{stud.rollNo || 'N/A'}</td>
                    <td className="p-3 font-extrabold text-slate-100">{stud.name}</td>
                    <td className="p-3">{stud.gradeClass}</td>
                    <td className="p-3 text-slate-400">{stud.parentName}</td>
                    <td className="p-3 font-mono text-slate-400">{stud.phone || '+91 94500 XXXXX'}</td>
                    <td className="p-3">
                      <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-emerald-600/15 text-emerald-400 border border-emerald-500/10">Active</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'attendance' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Roll</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Class</th>
                  <th className="p-3 text-center">July 13</th>
                  <th className="p-3 text-center">July 12</th>
                  <th className="p-3 text-center">July 11</th>
                  <th className="p-3 text-center">July 10</th>
                  <th className="p-3 text-center">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                {filteredStudents.map((stud, idx) => (
                  <tr key={stud.id} className="hover:bg-slate-900/30">
                    <td className="p-3 font-mono text-slate-500">{stud.rollNo || '01'}</td>
                    <td className="p-3 font-extrabold text-slate-100">{stud.name}</td>
                    <td className="p-3">{stud.gradeClass}</td>
                    <td className="p-3 text-center text-emerald-400 font-bold">Present</td>
                    <td className="p-3 text-center text-emerald-400 font-bold">Present</td>
                    <td className="p-3 text-center text-emerald-400 font-bold">Present</td>
                    <td className="p-3 text-center text-rose-400 font-bold">{idx % 3 === 0 ? 'Absent' : 'Present'}</td>
                    <td className="p-3 text-center font-mono font-bold text-indigo-400">{idx % 3 === 0 ? '75%' : '100%'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeReport === 'fees' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Structure Name</th>
                  <th className="p-3">Target Class</th>
                  <th className="p-3">Term Duration</th>
                  <th className="p-3 text-right">Fee Amount (₹)</th>
                  <th className="p-3">Compulsory</th>
                  <th className="p-3">Active Sessions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                <tr className="hover:bg-slate-900/30">
                  <td className="p-3 font-extrabold text-slate-100">Primary General Tuition</td>
                  <td className="p-3">Class 1, Class 2, Class 3</td>
                  <td className="p-3">Monthly</td>
                  <td className="p-3 text-right font-mono font-bold text-slate-200">₹2,000</td>
                  <td className="p-3 text-emerald-400">Yes</td>
                  <td className="p-3 text-slate-400">2026-2027</td>
                </tr>
                <tr className="hover:bg-slate-900/30">
                  <td className="p-3 font-extrabold text-slate-100">High School Science Fee</td>
                  <td className="p-3">Class 10, Class 11</td>
                  <td className="p-3">Monthly</td>
                  <td className="p-3 text-right font-mono font-bold text-slate-200">₹3,500</td>
                  <td className="p-3 text-emerald-400">Yes</td>
                  <td className="p-3 text-slate-400">2026-2027</td>
                </tr>
                <tr className="hover:bg-slate-900/30">
                  <td className="p-3 font-extrabold text-slate-100">Annual Board Exam Charges</td>
                  <td className="p-3">Class 12</td>
                  <td className="p-3">Yearly (One-time)</td>
                  <td className="p-3 text-right font-mono font-bold text-slate-200">₹1,500</td>
                  <td className="p-3 text-emerald-400">Yes</td>
                  <td className="p-3 text-slate-400">2026-2027</td>
                </tr>
              </tbody>
            </table>
          )}

          {activeReport === 'collections' && (
            <div className="space-y-4 font-medium">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-3">Transaction ID</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Class</th>
                    <th className="p-3">Receipt Ledger</th>
                    <th className="p-3">Method</th>
                    <th className="p-3 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                  {collectionsData.map((txn) => (
                    <tr key={txn.id} className="hover:bg-slate-900/30">
                      <td className="p-3 font-mono text-indigo-400 text-[10px] font-bold">{txn.id}</td>
                      <td className="p-3 font-mono text-slate-400">{txn.date}</td>
                      <td className="p-3 font-extrabold text-slate-100">{txn.name}</td>
                      <td className="p-3">{txn.class}</td>
                      <td className="p-3 text-indigo-400 capitalize">{txn.category}</td>
                      <td className="p-3">
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-600/15 text-emerald-400">
                          {txn.method} Only
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono text-slate-200 font-bold">₹{txn.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="bg-slate-900/40 p-4 border-t border-slate-900 flex justify-between items-center text-xs font-bold text-slate-300 font-mono">
                <span>TOTAL REVENUE COLLECTED ({selectedMonth})</span>
                <span className="text-emerald-400 text-sm">₹{totalCollected.toLocaleString()} (CASH ONLY)</span>
              </div>
            </div>
          )}

          {activeReport === 'results' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Roll</th>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Class</th>
                  <th className="p-3">Maths Grade</th>
                  <th className="p-3">Science Grade</th>
                  <th className="p-3">English Grade</th>
                  <th className="p-3">Decision Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-medium text-slate-300">
                {resultsData.map((res) => (
                  <tr key={res.name} className="hover:bg-slate-900/30">
                    <td className="p-3 font-mono text-slate-500">{res.rollNo}</td>
                    <td className="p-3 font-extrabold text-slate-100">{res.name}</td>
                    <td className="p-3">{res.class}</td>
                    <td className="p-3 font-mono text-slate-200">{res.math}</td>
                    <td className="p-3 font-mono text-slate-200">{res.science}</td>
                    <td className="p-3 font-mono text-slate-200">{res.english}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-600/15 text-emerald-400 border border-emerald-500/10">
                        {res.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
