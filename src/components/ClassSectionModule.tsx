import React, { useState } from 'react';
import { Layers, Plus, Users, Trash2, Edit } from 'lucide-react';
import { Student } from '../types';

interface ClassSectionModuleProps {
  students: Student[];
  triggerToast: (msg: string) => void;
}

interface ClassItem {
  id: string;
  name: string;
  sections: string[];
  classTeacher: string;
}

export default function ClassSectionModule({ students, triggerToast }: ClassSectionModuleProps) {
  const [classes, setClasses] = useState<ClassItem[]>([
    { id: '1', name: 'Class 1', sections: ['A', 'B'], classTeacher: 'Anjali Sharma' },
    { id: '2', name: 'Class 2', sections: ['A', 'B', 'C'], classTeacher: 'Rajesh Mishra' },
    { id: '3', name: 'Class 10', sections: ['A'], classTeacher: 'Suresh Kumar' },
    { id: '4', name: 'Class 11', sections: ['Science', 'Commerce'], classTeacher: 'Vikram Seth' },
    { id: '5', name: 'Class 12', sections: ['Science', 'Commerce'], classTeacher: 'Karan Malhotra' }
  ]);

  const [newClassName, setNewClassName] = useState('');
  const [newSections, setNewSections] = useState('A, B');
  const [newTeacher, setNewTeacher] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const getStudentCount = (className: string, section?: string) => {
    return students.filter(s => {
      const matchClass = s.gradeClass.toLowerCase().includes(className.toLowerCase());
      if (section) {
        return matchClass && s.rollNo?.toLowerCase() === section.toLowerCase(); // or match with section
      }
      return matchClass;
    }).length;
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const sectionsArray = newSections
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const newClass: ClassItem = {
      id: String(Date.now()),
      name: newClassName,
      sections: sectionsArray.length > 0 ? sectionsArray : ['A'],
      classTeacher: newTeacher || 'Not Assigned'
    };

    setClasses([...classes, newClass]);
    setNewClassName('');
    setNewSections('A, B');
    setNewTeacher('');
    setIsAdding(false);
    triggerToast(`Class ${newClassName} added successfully!`);
  };

  const handleDeleteClass = (id: string, name: string) => {
    setClasses(classes.filter(c => c.id !== id));
    triggerToast(`Class ${name} deleted successfully!`);
  };

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            Class & Section Management
          </h2>
          <p className="text-xs text-slate-500">Configure academic grades, active sections, and class teacher mappings.</p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {isAdding ? 'Cancel' : 'Add Class'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddClass} className="bg-slate-900/40 border border-slate-900/60 p-4 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Class / Grade Name</label>
            <input
              type="text"
              placeholder="e.g. Class 5 or UKG"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Sections (comma separated)</label>
            <input
              type="text"
              placeholder="e.g. A, B, C"
              value={newSections}
              onChange={(e) => setNewSections(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Class Teacher</label>
            <input
              type="text"
              placeholder="e.g. Mr. S. Sharma"
              value={newTeacher}
              onChange={(e) => setNewTeacher(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>
          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
            >
              Save Class Config
            </button>
          </div>
        </form>
      )}

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((cls) => {
          const classStudents = getStudentCount(cls.name);
          return (
            <div key={cls.id} className="bg-slate-900/20 border border-slate-900 p-4 rounded-xl flex flex-col justify-between space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-extrabold text-slate-200 text-sm">{cls.name}</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Teacher: <span className="font-medium text-slate-400">{cls.classTeacher}</span></p>
                </div>
                <button
                  onClick={() => handleDeleteClass(cls.id, cls.name)}
                  className="p-1 hover:bg-rose-500/10 text-slate-600 hover:text-rose-400 rounded transition"
                  title="Remove Class"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Sections list tags */}
              <div className="flex flex-wrap gap-1.5">
                {cls.sections.map((sec, idx) => (
                  <span key={idx} className="px-2 py-0.5 bg-slate-950 border border-slate-800 rounded-md text-[9px] font-bold text-indigo-400">
                    Sec {sec}
                  </span>
                ))}
              </div>

              {/* Footer count indicator */}
              <div className="border-t border-slate-800/40 pt-2 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  {classStudents} Students Registered
                </span>
                <span className="text-[9px] bg-slate-900 px-1.5 py-0.5 rounded text-indigo-400 font-bold uppercase tracking-wider">Active</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
