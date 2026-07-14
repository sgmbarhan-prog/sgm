import React, { useState } from 'react';
import { ShieldAlert, Plus, Users, Trash2, Shield, Mail, Phone, Calendar } from 'lucide-react';

interface StaffItem {
  id: string;
  name: string;
  role: 'admin' | 'principal' | 'accountant' | 'receptionist' | 'librarian' | 'warden' | 'driver' | 'support';
  email: string;
  phone: string;
  joiningDate: string;
  status: 'active' | 'suspended';
  salary: number;
}

interface StaffModuleProps {
  triggerToast: (msg: string) => void;
  currentUserRole: string;
}

export default function StaffModule({ triggerToast, currentUserRole }: StaffModuleProps) {
  const [staff, setStaff] = useState<StaffItem[]>([
    { id: 'STF-101', name: 'Ramesh Kumar', role: 'accountant', email: 'accountant@sgm.edu', phone: '+91 94500 55555', joiningDate: '2023-04-12', status: 'active', salary: 32000 },
    { id: 'STF-102', name: 'Priya Verma', role: 'receptionist', email: 'reception@sgm.edu', phone: '+91 94500 66666', joiningDate: '2024-01-08', status: 'active', salary: 18000 },
    { id: 'STF-103', name: 'Vijay Chawla', role: 'librarian', email: 'vijay.library@sgm.edu', phone: '+91 94500 77712', joiningDate: '2022-07-15', status: 'active', salary: 22000 },
    { id: 'STF-104', name: 'Gopal Yadav', role: 'driver', email: 'gopal.driver@sgm.edu', phone: '+91 94500 88823', joiningDate: '2021-09-01', status: 'active', salary: 15000 },
    { id: 'STF-105', name: 'Sohan Das', role: 'support', email: 'sohan.support@sgm.edu', phone: '+91 94500 99934', joiningDate: '2023-11-20', status: 'active', salary: 12000 }
  ]);

  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newStaff, setNewStaff] = useState({
    name: '',
    role: 'support' as StaffItem['role'],
    email: '',
    phone: '',
    joiningDate: new Date().toISOString().split('T')[0],
    salary: 15000
  });

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.name.trim() || !newStaff.email.trim()) return;

    const staffMember: StaffItem = {
      id: `STF-${Math.floor(100 + Math.random() * 900)}`,
      name: newStaff.name,
      role: newStaff.role,
      email: newStaff.email,
      phone: newStaff.phone || '+91 94500 00000',
      joiningDate: newStaff.joiningDate,
      status: 'active',
      salary: Number(newStaff.salary) || 12000
    };

    setStaff([...staff, staffMember]);
    setNewStaff({
      name: '',
      role: 'support',
      email: '',
      phone: '',
      joiningDate: new Date().toISOString().split('T')[0],
      salary: 15000
    });
    setIsAdding(false);
    triggerToast(`Staff ${staffMember.name} registered successfully!`);
  };

  const handleDeleteStaff = (id: string, name: string) => {
    setStaff(staff.filter(s => s.id !== id));
    triggerToast(`Staff ${name} removed from registry.`);
  };

  const filteredStaff = staff.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            Non-Teaching Staff Management
          </h2>
          <p className="text-xs text-slate-500">Add, track, and manage details of administrators, accountants, drivers, and support workers.</p>
        </div>

        {['super_admin', 'admin', 'principal'].includes(currentUserRole) && (
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {isAdding ? 'Cancel' : 'Register New Staff'}
          </button>
        )}
      </div>

      {isAdding && (
        <form onSubmit={handleAddStaff} className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
            <input
              type="text"
              placeholder="e.g. Ramesh Kumar"
              value={newStaff.name}
              onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Role / Designation</label>
            <select
              value={newStaff.role}
              onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value as StaffItem['role'] })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="accountant">Accountant</option>
              <option value="receptionist">Receptionist</option>
              <option value="librarian">Librarian</option>
              <option value="warden">Hostel Warden</option>
              <option value="driver">Transport Driver</option>
              <option value="support">Support Worker</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email ID</label>
            <input
              type="email"
              placeholder="e.g. email@sgm.edu"
              value={newStaff.email}
              onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone Number</label>
            <input
              type="text"
              placeholder="e.g. +91 94500 XXXXX"
              value={newStaff.phone}
              onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Monthly Salary (₹)</label>
            <input
              type="number"
              placeholder="e.g. 18000"
              value={newStaff.salary}
              onChange={(e) => setNewStaff({ ...newStaff, salary: Number(e.target.value) })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Joining Date</label>
            <input
              type="date"
              value={newStaff.joiningDate}
              onChange={(e) => setNewStaff({ ...newStaff, joiningDate: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
            >
              Add Staff Member
            </button>
          </div>
        </form>
      )}

      {/* Roster Controls & Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search staff by ID, Name or Role..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-900/40 border border-slate-900 rounded-xl pl-4 pr-10 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
        />
      </div>

      {/* Staff Table */}
      <div className="border border-slate-900 rounded-xl overflow-hidden bg-slate-900/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider text-[10px]">
                <th className="p-3">Staff ID</th>
                <th className="p-3">Full Name</th>
                <th className="p-3">Designation / Role</th>
                <th className="p-3">Contacts</th>
                <th className="p-3">Joining Date</th>
                <th className="p-3">Salary (₹)</th>
                <th className="p-3">Status</th>
                {['super_admin', 'admin', 'principal'].includes(currentUserRole) && <th className="p-3 text-center">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900 font-medium">
              {filteredStaff.map((member) => (
                <tr key={member.id} className="hover:bg-slate-900/30 text-slate-300">
                  <td className="p-3 font-mono text-indigo-400 text-[10px]">{member.id}</td>
                  <td className="p-3 font-extrabold text-slate-100">{member.name}</td>
                  <td className="p-3 capitalize">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] bg-indigo-500/10 border border-indigo-500/15 text-indigo-400 font-bold">
                      {member.role}
                    </span>
                  </td>
                  <td className="p-3 space-y-0.5">
                    <p className="flex items-center gap-1 text-[10px]"><Mail className="w-3 h-3 text-slate-500" /> {member.email}</p>
                    <p className="flex items-center gap-1 text-[10px]"><Phone className="w-3 h-3 text-slate-500" /> {member.phone}</p>
                  </td>
                  <td className="p-3 text-slate-400">{member.joiningDate}</td>
                  <td className="p-3 font-mono text-slate-200">₹{member.salary.toLocaleString()}</td>
                  <td className="p-3">
                    <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-emerald-600/15 text-emerald-400 border border-emerald-500/10">
                      {member.status}
                    </span>
                  </td>
                  {['super_admin', 'admin', 'principal'].includes(currentUserRole) && (
                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleDeleteStaff(member.id, member.name)}
                        className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition"
                        title="Delete Staff"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
