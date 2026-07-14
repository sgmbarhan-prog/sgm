import React, { useState } from 'react';
import { Award, Printer, User, ShieldCheck, FileText, Compass } from 'lucide-react';
import { Student } from '../types';

interface CertificatesModuleProps {
  students: Student[];
  triggerToast: (msg: string) => void;
}

type CertType = 'idcard' | 'transfer' | 'character' | 'bonafide';

export default function CertificatesModule({ students, triggerToast }: CertificatesModuleProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');
  const [certType, setCertType] = useState<CertType>('idcard');
  const [tcReason, setTcReason] = useState('Completed Secondary Education');
  const [conduct, setConduct] = useState('Excellent & Exemplary');

  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0];

  const handlePrint = () => {
    window.print();
    triggerToast('Preparing printable document layout...');
  };

  if (!selectedStudent) {
    return (
      <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 text-center">
        <Award className="w-8 h-8 text-slate-700 mx-auto mb-2" />
        <p className="text-xs text-slate-500 font-bold">Please add students in the registry before generating certificates.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-6">
      {/* Top Controls & Selectors */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-400" />
            Certificates & Student Credentials
          </h2>
          <p className="text-xs text-slate-500 font-medium">Instantly generate and print authentic school credentials, ID cards, and official certificates.</p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Print Document
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Certificate Configuration sidebar */}
        <div className="space-y-4 font-medium">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Select Student</label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none"
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.gradeClass})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Certificate Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setCertType('idcard')}
                className={`p-2.5 text-left rounded-xl border text-xs transition ${
                  certType === 'idcard' ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Student ID Card
              </button>
              <button
                onClick={() => setCertType('transfer')}
                className={`p-2.5 text-left rounded-xl border text-xs transition ${
                  certType === 'transfer' ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Transfer (TC)
              </button>
              <button
                onClick={() => setCertType('character')}
                className={`p-2.5 text-left rounded-xl border text-xs transition ${
                  certType === 'character' ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Character Cert
              </button>
              <button
                onClick={() => setCertType('bonafide')}
                className={`p-2.5 text-left rounded-xl border text-xs transition ${
                  certType === 'bonafide' ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Bonafide Cert
              </button>
            </div>
          </div>

          {certType === 'transfer' && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Reason for Leaving</label>
              <input
                type="text"
                value={tcReason}
                onChange={(e) => setTcReason(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
              />
            </div>
          )}

          {certType === 'character' && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">General Conduct Rating</label>
              <input
                type="text"
                value={conduct}
                onChange={(e) => setConduct(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Certificate preview panel (styled white for printable accuracy) */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800/80 p-6 rounded-2xl flex items-center justify-center min-h-[380px]">
          
          {/* Printable Wrapper */}
          <div className="w-full max-w-lg print:max-w-full">
            {certType === 'idcard' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Front Side */}
                <div className="bg-white text-slate-900 border-2 border-slate-300 w-full aspect-[3.375/2.125] p-4 rounded-xl flex flex-col justify-between shadow-md relative overflow-hidden font-sans">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/60 rounded-bl-full pointer-events-none border-b border-l border-indigo-100" />
                  
                  {/* ID Header */}
                  <div className="border-b-2 border-slate-200 pb-1.5">
                    <h3 className="text-[11px] font-black tracking-wide text-indigo-900 uppercase">SARASWATI GYAN MANDIR</h3>
                    <p className="text-[7px] text-indigo-600 font-bold tracking-wider uppercase">Senior Secondary Education • Estd 1995</p>
                  </div>

                  {/* ID Core Info */}
                  <div className="flex gap-3 my-1.5 flex-1 items-center">
                    <img
                      src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${selectedStudent.name}`}
                      alt="avatar"
                      className="w-12 h-12 rounded-lg border border-slate-200 object-cover bg-slate-100"
                    />
                    <div className="text-[10px] space-y-0.5 font-medium leading-tight text-slate-700">
                      <p className="text-xs font-black text-slate-900">{selectedStudent.name}</p>
                      <p>Class: <span className="font-bold text-slate-900">{selectedStudent.gradeClass}</span></p>
                      <p>Roll No: <span className="font-bold text-slate-900">{selectedStudent.rollNo || '08'}</span></p>
                      <p>Adm ID: <span className="font-mono font-bold text-indigo-600">{selectedStudent.id}</span></p>
                    </div>
                  </div>

                  {/* ID Footer */}
                  <div className="flex justify-between items-center text-[7px] font-bold text-slate-400 border-t border-slate-100 pt-1">
                    <span>ACADEMIC SESSION: 2026-27</span>
                    <span className="text-[8px] font-black text-indigo-900 tracking-wider">STUDENT ID CARD</span>
                  </div>
                </div>

                {/* Back Side */}
                <div className="bg-white text-slate-900 border-2 border-slate-300 w-full aspect-[3.375/2.125] p-4 rounded-xl flex flex-col justify-between shadow-md font-sans relative">
                  <div className="space-y-1 text-[9px] text-slate-600 font-medium leading-tight">
                    <p className="font-black text-slate-800 uppercase text-[10px] border-b border-slate-100 pb-1">Emergency Contacts & Info</p>
                    <p>Parent: <span className="font-bold text-slate-800">{selectedStudent.parentName}</span></p>
                    <p>Phone: <span className="font-bold text-slate-800">{selectedStudent.phone || '+91 94500 XXXXX'}</span></p>
                    <p>Address: <span className="font-bold text-slate-800 truncate block">{selectedStudent.address || 'Gomti Nagar, Lucknow'}</span></p>
                  </div>

                  <div className="flex justify-between items-end border-t border-slate-200 pt-1.5 mt-2">
                    <div className="text-[7px] text-slate-400 font-bold">
                      <p>If found, please return to school office.</p>
                      <p>Reg No: SGM/REG/2026-05</p>
                    </div>
                    {/* Authorized Signature Stamp */}
                    <div className="text-center font-bold">
                      <div className="w-10 border-b border-slate-400 mx-auto" />
                      <span className="text-[6px] text-indigo-900 uppercase tracking-widest font-black block mt-0.5">PRINCIPAL STAMP</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {certType === 'transfer' && (
              <div className="bg-white text-slate-900 border-4 border-double border-indigo-900 p-6 rounded-lg space-y-4 font-serif relative overflow-hidden shadow-md">
                {/* watermark or background sign */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] rotate-12 select-none pointer-events-none">
                  <Compass className="w-72 h-72 text-indigo-900" />
                </div>

                {/* Header */}
                <div className="text-center border-b border-slate-200 pb-2 space-y-1">
                  <h3 className="text-sm font-black tracking-wide text-indigo-950 uppercase">SARASWATI GYAN MANDIR SIKSHA SAMITI</h3>
                  <p className="text-[9px] font-sans font-bold text-indigo-600 tracking-widest uppercase">Affiliation No. 1930254 • Registration No. SGM/LKO/1995</p>
                  <p className="text-[8px] font-sans text-slate-400 font-medium">Head Office: Sector-4, Gomti Nagar, Lucknow, UP • Phone: +91 94500 XXXXX</p>
                  <h4 className="text-xs font-black tracking-widest text-indigo-900 underline uppercase pt-1 font-sans">TRANSFER CERTIFICATE (TC)</h4>
                </div>

                {/* Body Paragraph */}
                <div className="text-[10px] leading-relaxed space-y-3 font-medium text-slate-800 text-justify">
                  <p>
                    This is to certify that <span className="font-extrabold text-indigo-950 underline">{selectedStudent.name}</span>, 
                    son/daughter of <span className="font-extrabold text-indigo-950 underline">{selectedStudent.parentName}</span>, was admitted 
                    to this institute on <span className="font-bold underline">{(selectedStudent as any).admissionDate || '2024-04-05'}</span> on the 
                    authority of registration and has successfully attended the courses in class <span className="font-bold underline">{selectedStudent.gradeClass}</span>.
                  </p>
                  <p>
                    All dues and school fees have been cleared by the student up to the current session. 
                    The reason for leaving the institution is: <span className="font-bold underline text-indigo-950">{tcReason}</span>. 
                    His/Her general conduct during this academic session has been recorded as <span className="font-bold underline">{conduct}</span>.
                  </p>
                </div>

                {/* Signatures */}
                <div className="flex justify-between items-end pt-6 text-[9px] font-sans font-bold text-slate-600">
                  <div className="text-center">
                    <p className="underline mb-1">Prepared By</p>
                    <span className="text-[8px] uppercase">Clerk / Registry Office</span>
                  </div>
                  <div className="text-center">
                    <div className="w-16 border-b border-indigo-900/30 mb-1 mx-auto" />
                    <span className="text-[8px] text-indigo-900 font-extrabold uppercase">PRINCIPAL SIGNATURE</span>
                  </div>
                </div>
              </div>
            )}

            {certType === 'character' && (
              <div className="bg-white text-slate-900 border-4 border-double border-indigo-900 p-6 rounded-lg space-y-4 font-serif relative overflow-hidden shadow-md">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] select-none pointer-events-none">
                  <Compass className="w-72 h-72 text-indigo-900" />
                </div>

                <div className="text-center border-b border-slate-200 pb-2 space-y-1">
                  <h3 className="text-sm font-black tracking-wide text-indigo-950 uppercase">SARASWATI GYAN MANDIR SIKSHA SAMITI</h3>
                  <p className="text-[9px] font-sans font-bold text-indigo-600 tracking-widest uppercase">Affiliation No. 1930254 • Registration No. SGM/LKO/1995</p>
                  <h4 className="text-xs font-black tracking-widest text-indigo-900 underline uppercase pt-1 font-sans">CHARACTER CERTIFICATE</h4>
                </div>

                <div className="text-[10px] leading-relaxed space-y-3 font-medium text-slate-800 text-justify">
                  <p>
                    This is to certify that <span className="font-extrabold text-indigo-950 underline">{selectedStudent.name}</span>, 
                    son/daughter of <span className="font-extrabold text-indigo-950 underline">{selectedStudent.parentName}</span>, was a bonafide 
                    student of this school studying in Class <span className="font-bold underline">{selectedStudent.gradeClass}</span>.
                  </p>
                  <p>
                    To the best of my personal knowledge and institutional records, he/she bears a <span className="font-extrabold text-indigo-950 underline">{conduct}</span> character 
                    and general conduct. He/she is obedient, hardworking, and active in co-curricular activities.
                  </p>
                  <p>
                    I wish him/her every success in all future academic endeavors and career objectives.
                  </p>
                </div>

                <div className="flex justify-between items-end pt-6 text-[9px] font-sans font-bold text-slate-600">
                  <div className="text-center">
                    <p className="underline mb-1">Date: 2026-07-13</p>
                    <span className="text-[8px] uppercase">Gomti Nagar Office</span>
                  </div>
                  <div className="text-center">
                    <div className="w-16 border-b border-indigo-900/30 mb-1 mx-auto" />
                    <span className="text-[8px] text-indigo-900 font-extrabold uppercase">PRINCIPAL SIGNATURE</span>
                  </div>
                </div>
              </div>
            )}

            {certType === 'bonafide' && (
              <div className="bg-white text-slate-900 border-4 border-double border-indigo-900 p-6 rounded-lg space-y-4 font-serif relative overflow-hidden shadow-md">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] select-none pointer-events-none">
                  <Compass className="w-72 h-72 text-indigo-900" />
                </div>

                <div className="text-center border-b border-slate-200 pb-2 space-y-1">
                  <h3 className="text-sm font-black tracking-wide text-indigo-950 uppercase">SARASWATI GYAN MANDIR SIKSHA SAMITI</h3>
                  <p className="text-[9px] font-sans font-bold text-indigo-600 tracking-widest uppercase">Affiliation No. 1930254 • Registration No. SGM/LKO/1995</p>
                  <h4 className="text-xs font-black tracking-widest text-indigo-900 underline uppercase pt-1 font-sans">BONAFIDE STUDENT CERTIFICATE</h4>
                </div>

                <div className="text-[10px] leading-relaxed space-y-3 font-medium text-slate-800 text-justify">
                  <p>
                    This is to certify that <span className="font-extrabold text-indigo-950 underline">{selectedStudent.name}</span>, 
                    son/daughter of <span className="font-extrabold text-indigo-950 underline">{selectedStudent.parentName}</span>, is a bonafide 
                    and registered student of <span className="font-bold">Saraswati Gyan Mandir</span> during the academic session 
                    <span className="font-extrabold text-indigo-950 underline"> 2026-2027</span>.
                  </p>
                  <p>
                    He/She is currently studying in Class <span className="font-bold underline">{selectedStudent.gradeClass}</span> under admission registration number 
                    <span className="font-bold underline font-sans"> {selectedStudent.id}</span>.
                  </p>
                  <p>
                    This certificate is being issued on his/her request to facilitate official verifications or external applications.
                  </p>
                </div>

                <div className="flex justify-between items-end pt-6 text-[9px] font-sans font-bold text-slate-600">
                  <div className="text-center">
                    <p className="underline mb-1">Date: 2026-07-13</p>
                    <span className="text-[8px] uppercase">Lucknow Secretariat</span>
                  </div>
                  <div className="text-center">
                    <div className="w-16 border-b border-indigo-900/30 mb-1 mx-auto" />
                    <span className="text-[8px] text-indigo-900 font-extrabold uppercase">PRINCIPAL SIGNATURE</span>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
