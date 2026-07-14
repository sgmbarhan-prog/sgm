import React from 'react';
import { X, Printer, Check, CreditCard, Award, Heart, Shield } from 'lucide-react';
import { FeeInvoice, Student } from '../types';
import { mockStudents } from '../mockData';

interface PrintableFeeSlipModalProps {
  invoice: FeeInvoice;
  onClose: () => void;
}

export default function PrintableFeeSlipModal({ invoice, onClose }: PrintableFeeSlipModalProps) {
  // Find matching student details
  const student = mockStudents.find(s => s.id === invoice.studentId);
  const parentName = student ? student.parentName : "Sri Ram Prasad"; // fallback authentic indian name
  const rollNo = student ? student.rollNo : "05"; // fallback roll no
  const address = student ? student.address : "Main Sector, Springfield";

  // Fee breakdown calculations
  const tuitionFee = Number((invoice.amount * 0.70).toFixed(2));
  const devFee = Number((invoice.amount * 0.15).toFixed(2));
  const examFee = Number((invoice.amount * 0.10).toFixed(2));
  const sportsFee = Number((invoice.amount * 0.05).toFixed(2));
  const totalCalculated = Number((tuitionFee + devFee + examFee + sportsFee).toFixed(2));

  // Print function
  const handlePrint = () => {
    window.print();
  };

  const renderSingleSlip = (copyType: 'OFFICE COPY' | 'PARENT / STUDENT COPY') => {
    return (
      <div className="bg-white text-slate-900 p-6 border-2 border-slate-300 rounded-xl space-y-4 font-sans relative overflow-hidden shadow-sm">
        {/* Decorative corner accent for school vibe */}
        <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-50/40 rounded-bl-full pointer-events-none border-b border-l border-indigo-100" />
        
        {/* Header Block */}
        <div className="flex items-start justify-between border-b-2 border-slate-200 pb-3">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-black tracking-wider text-indigo-900 uppercase">
              SARASWATI GYAN MANDIR SIKSHA SAMITI
            </h2>
            <p className="text-[10px] font-bold text-indigo-600 tracking-wider uppercase">
              Affiliated & Recognized Educational Council • Estd. 1995
            </p>
            <p className="text-[9px] text-slate-500 font-medium">
              Registered Siksha Samiti Office: Sector-4, Gomti Nagar • Phone: +91 94500 XXXXX
            </p>
          </div>
          
          <div className="text-right">
            <span className="inline-block px-2.5 py-1 bg-slate-100 border border-slate-300 text-[10px] font-black uppercase text-slate-700 rounded-md tracking-wider">
              {copyType}
            </span>
            <p className="text-[10px] text-slate-500 font-mono mt-1.5">No: <span className="font-bold text-slate-800">{invoice.invoiceNo}</span></p>
          </div>
        </div>

        {/* Student details grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 text-[11px] bg-slate-50 p-3 rounded-lg border border-slate-100">
          <div>
            <span className="text-slate-400 font-medium">Student Name:</span>
            <p className="font-extrabold text-slate-800 text-xs mt-0.5">{invoice.studentName}</p>
          </div>
          <div>
            <span className="text-slate-400 font-medium">Student ID / Roll:</span>
            <p className="font-bold text-slate-700 text-xs mt-0.5">{invoice.studentId} • Roll: {rollNo}</p>
          </div>
          <div>
            <span className="text-slate-400 font-medium">Class / Section:</span>
            <p className="font-bold text-slate-700 text-xs mt-0.5">{invoice.gradeClass}</p>
          </div>
          <div>
            <span className="text-slate-400 font-medium">Parent / Guardian:</span>
            <p className="font-bold text-slate-700 text-xs mt-0.5">{parentName}</p>
          </div>
        </div>

        {/* Invoice timing metadata */}
        <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium px-1">
          <div>
            <span>Due Date: </span>
            <span className="font-bold text-slate-700">{invoice.dueDate}</span>
          </div>
          {invoice.status === 'paid' && (
            <div>
              <span>Date of Payment: </span>
              <span className="font-bold text-slate-700">{invoice.paidDate || '2026-07-13'}</span>
            </div>
          )}
          <div>
            <span>Method: </span>
            <span className="font-bold text-slate-700 uppercase">{invoice.paymentMethod || 'Cash/Offline Office Counter'}</span>
          </div>
        </div>

        {/* Itemized Fee Breakdown Table */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="bg-slate-100/80 text-slate-600 font-bold border-b border-slate-200 text-[10px] uppercase">
                <th className="py-2 px-3">S.No.</th>
                <th className="py-2 px-3">Fee Particular / Description</th>
                <th className="py-2 px-3 text-right">Amount ($)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2 px-3 text-slate-400 font-mono">01</td>
                <td className="py-2 px-3 font-medium">Academic Session Tuition Fee</td>
                <td className="py-2 px-3 text-right font-mono">${tuitionFee.toFixed(2)}</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-slate-400 font-mono">02</td>
                <td className="py-2 px-3 font-medium">Campus Development & Infrastructure Maintenance</td>
                <td className="py-2 px-3 text-right font-mono">${devFee.toFixed(2)}</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-slate-400 font-mono">03</td>
                <td className="py-2 px-3 font-medium">Examination Fees & Library Access Stipend</td>
                <td className="py-2 px-3 text-right font-mono">${examFee.toFixed(2)}</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-slate-400 font-mono">04</td>
                <td className="py-2 px-3 font-medium">Sports, Co-curricular & Cultural Activities</td>
                <td className="py-2 px-3 text-right font-mono">${sportsFee.toFixed(2)}</td>
              </tr>
              <tr className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
                <td colSpan={2} className="py-2.5 px-3 text-right text-[10px] uppercase tracking-wider">Grand Total Amount</td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-indigo-900">${totalCalculated.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer / Signatures Block */}
        <div className="flex justify-between items-end pt-4 mt-2">
          {/* Status Stamp */}
          <div>
            {invoice.status === 'paid' ? (
              <div className="border-2 border-emerald-600 rounded-lg text-emerald-600 font-extrabold uppercase py-1 px-3 text-center inline-block transform -rotate-3 tracking-wider text-[11px] bg-emerald-50/50">
                ★ PAID & RECEIVED ★
              </div>
            ) : (
              <div className="border-2 border-amber-500 rounded-lg text-amber-500 font-extrabold uppercase py-1 px-3 text-center inline-block transform -rotate-3 tracking-wider text-[11px] bg-amber-50/50">
                ⚠️ PENDING BALANCE
              </div>
            )}
          </div>

          {/* Authorised Signatures */}
          <div className="flex gap-8 text-[10px] text-slate-500">
            <div className="text-center space-y-8">
              <div className="w-28 border-b border-slate-300 mx-auto" />
              <span>Parent / Guardian</span>
            </div>
            <div className="text-center space-y-8">
              <div className="w-28 border-b border-indigo-200 mx-auto relative">
                {invoice.status === 'paid' && (
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-serif text-[10px] text-slate-400/80 italic select-none">
                    SGM Office
                  </span>
                )}
              </div>
              <span className="text-indigo-950 font-bold">Accounts Officer</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      {/* Dynamic Style Injection for Perfect Hardware Printing */}
      <style>{`
        @media print {
          /* Hide dev servers and AI Studio shell */
          body * {
            visibility: hidden !important;
          }
          /* Make our special printing component visible and take over the page */
          #printable-slip-modal-container,
          #printable-slip-modal-container * {
            visibility: visible !important;
          }
          #printable-slip-modal-container {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
          }
          /* Hide non-printable items inside the container */
          .no-print {
            display: none !important;
            height: 0 !important;
            width: 0 !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          /* Keep the print preview nice and tall */
          .slip-gap-dashed {
            border-top: 2px dashed #94a3b8 !important;
            margin: 2rem 0 !important;
          }
        }
      `}</style>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[96vh]">
        
        {/* Modal Header Actions (Hide on Print) */}
        <div className="no-print p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Dual Fee Invoice Receipt</h3>
              <p className="text-[11px] text-slate-400">Authentic double-coupon format (Office Copy + Parent Copy)</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-indigo-600/10"
            >
              <Printer className="w-4 h-4" />
              <span>Print Slips</span>
            </button>
            
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Wrapper */}
        <div id="printable-slip-modal-container" className="p-4 sm:p-8 overflow-y-auto flex-1 bg-slate-950/30">
          <div className="max-w-3xl mx-auto space-y-6">
            
            {/* Copy 1: Office Copy */}
            {renderSingleSlip('OFFICE COPY')}

            {/* Scissors Cutting Line (Hides partially on crisp print, but shows dash) */}
            <div className="py-2 flex items-center justify-center gap-2 text-slate-400 text-xs font-mono select-none">
              <div className="flex-1 border-t-2 border-dashed border-slate-700" />
              <span>✂️ FOLD & CUT ALONG THIS LINE (FOR ACCOUNTING OFFICE)</span>
              <div className="flex-1 border-t-2 border-dashed border-slate-700" />
            </div>

            {/* Copy 2: Parent / Student Copy */}
            {renderSingleSlip('PARENT / STUDENT COPY')}

          </div>
        </div>

        {/* Modal Footer Info (Hide on Print) */}
        <div className="no-print p-4 border-t border-slate-800 bg-slate-950/40 text-center text-[10px] text-slate-500 font-medium">
          Note: This document functions as official confirmation of transactions issued by SARASWATI GYAN MANDIR SIKSHA SAMITI ERP.
        </div>

      </div>
    </div>
  );
}
