import React, { useState } from 'react';
import { BookOpen, Plus, Trash2, Calendar, ClipboardList } from 'lucide-react';

interface HomeworkItem {
  id: string;
  gradeClass: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string;
  assignedBy: string;
}

interface HomeworkModuleProps {
  triggerToast: (msg: string) => void;
  currentUserRole: string;
  currentUserName: string;
}

export default function HomeworkModule({ triggerToast, currentUserRole, currentUserName }: HomeworkModuleProps) {
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>([
    { id: 'HW-101', gradeClass: 'Class 10', subject: 'Mathematics', title: 'Quadratic Equations Exercise 4.2', description: 'Solve all questions from 1 to 10 in the practice notebook. Show full working steps for each proof.', dueDate: '2026-07-16', assignedBy: 'Anjali Sharma' },
    { id: 'HW-102', gradeClass: 'Class 10', subject: 'Physics', title: 'Reflection of Light Notes', description: 'Draw ray diagrams for concave and convex mirrors when the object is placed at focus and between F and C.', dueDate: '2026-07-15', assignedBy: 'Suresh Kumar' },
    { id: 'HW-103', gradeClass: 'Class 11', subject: 'Chemistry', title: 'Periodic Table Trends', description: 'Write brief descriptions explaining down-the-group trends of ionization enthalpy and electro-negativity.', dueDate: '2026-07-18', assignedBy: 'Karan Malhotra' },
    { id: 'HW-104', gradeClass: 'Class 12', subject: 'English', title: 'The Last Lesson Essays', description: 'Write an essay highlighting the historical significance and emotional gravity portrayed in Chapters 1-2.', dueDate: '2026-07-14', assignedBy: 'Vikram Seth' }
  ]);

  const [isAdding, setIsAdding] = useState(false);
  const [classFilter, setClassFilter] = useState('');
  const [newHw, setNewHw] = useState({
    gradeClass: 'Class 10',
    subject: '',
    title: '',
    description: '',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  });

  const handleAddHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHw.subject.trim() || !newHw.title.trim()) return;

    const newHwItem: HomeworkItem = {
      id: `HW-${Math.floor(100 + Math.random() * 900)}`,
      gradeClass: newHw.gradeClass,
      subject: newHw.subject,
      title: newHw.title,
      description: newHw.description,
      dueDate: newHw.dueDate,
      assignedBy: currentUserName || 'Class Teacher'
    };

    setHomeworks([newHwItem, ...homeworks]);
    setNewHw({
      gradeClass: 'Class 10',
      subject: '',
      title: '',
      description: '',
      dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
    });
    setIsAdding(false);
    triggerToast(`Homework for ${newHw.gradeClass} assigned!`);
  };

  const handleDeleteHomework = (id: string) => {
    setHomeworks(homeworks.filter(hw => hw.id !== id));
    triggerToast('Homework assignment removed.');
  };

  const filteredHw = classFilter 
    ? homeworks.filter(hw => hw.gradeClass.toLowerCase().includes(classFilter.toLowerCase()))
    : homeworks;

  const isTeacherOrAdmin = ['super_admin', 'admin', 'principal', 'teacher'].includes(currentUserRole);

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-400" />
            Homework & Daily Assignments
          </h2>
          <p className="text-xs text-slate-500">Track current daily lessons, home exercises, projects, and submission schedules.</p>
        </div>

        {isTeacherOrAdmin && (
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {isAdding ? 'Cancel' : 'Create Assignment'}
          </button>
        )}
      </div>

      {isAdding && (
        <form onSubmit={handleAddHomework} className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Target Class / Section</label>
            <select
              value={newHw.gradeClass}
              onChange={(e) => setNewHw({ ...newHw, gradeClass: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="Class 1">Class 1</option>
              <option value="Class 2">Class 2</option>
              <option value="Class 10">Class 10</option>
              <option value="Class 11">Class 11</option>
              <option value="Class 12">Class 12</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Subject</label>
            <input
              type="text"
              placeholder="e.g. Mathematics, Chemistry"
              value={newHw.subject}
              onChange={(e) => setNewHw({ ...newHw, subject: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Submission Due Date</label>
            <input
              type="date"
              value={newHw.dueDate}
              onChange={(e) => setNewHw({ ...newHw, dueDate: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Homework Title / Topic</label>
            <input
              type="text"
              placeholder="e.g. Solve Trigonometric Formulas"
              value={newHw.title}
              onChange={(e) => setNewHw({ ...newHw, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
              required
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Instructions / Description</label>
            <textarea
              placeholder="Provide detailed instructions or question numbers..."
              value={newHw.description}
              onChange={(e) => setNewHw({ ...newHw, description: e.target.value })}
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
            >
              Assign Homework
            </button>
          </div>
        </form>
      )}

      {/* Filter and Selection Tabs */}
      <div className="flex gap-2">
        {['', 'Class 10', 'Class 11', 'Class 12'].map((cls) => (
          <button
            key={cls}
            onClick={() => setClassFilter(cls)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              classFilter === cls 
                ? 'bg-indigo-600 text-white' 
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            {cls || 'All Classes'}
          </button>
        ))}
      </div>

      {/* Homework List Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredHw.map((hw) => (
          <div key={hw.id} className="bg-slate-900/20 border border-slate-900 p-5 rounded-xl flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/15 text-indigo-400 font-bold text-[9px] rounded uppercase tracking-wide">
                  {hw.subject} • {hw.gradeClass}
                </span>
                {isTeacherOrAdmin && (
                  <button
                    onClick={() => handleDeleteHomework(hw.id)}
                    className="p-1 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <h3 className="font-extrabold text-slate-200 text-sm">{hw.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">{hw.description}</p>
            </div>

            <div className="border-t border-slate-800/40 pt-3 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                Due: <span className="text-slate-300 font-extrabold">{hw.dueDate}</span>
              </span>
              <span>By: <span className="text-indigo-400 font-extrabold">{hw.assignedBy}</span></span>
            </div>
          </div>
        ))}

        {filteredHw.length === 0 && (
          <div className="col-span-2 text-center py-12 bg-slate-900/10 border border-slate-900 border-dashed rounded-xl">
            <BookOpen className="w-8 h-8 text-slate-700 mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-bold">No homework assignments found for this class filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
