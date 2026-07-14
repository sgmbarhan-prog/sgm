import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Edit, 
  Trash2, 
  Shield, 
  KeyRound, 
  Lock, 
  Power, 
  Search, 
  CheckCircle, 
  XCircle,
  Mail,
  User,
  Phone,
  Clock
} from 'lucide-react';
import { AppUser } from '../types.ts';
import { authFetch } from '../lib/auth-service.ts';

interface UserRecord {
  id: number;
  username: string;
  email: string;
  fullName: string;
  mobile: string | null;
  role: string;
  status: string;
  profilePhoto: string | null;
  lastLogin: string | null;
  createdAt: string;
}

interface UserManagementProps {
  currentUser: AppUser;
}

export default function UserManagement({ currentUser }: UserManagementProps) {
  const [usersList, setUsersList] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Dialog states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);

  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState('student');
  const [status, setStatus] = useState('active');
  const [newPassword, setNewPassword] = useState('');

  const triggerFeedback = (success: string, error = '') => {
    setSuccessMsg(success);
    setErrorMsg(error);
    setTimeout(() => {
      setSuccessMsg('');
      setErrorMsg('');
    }, 4000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/users');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch users');
      setUsersList(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load user accounts database');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser.role === 'super_admin') {
      fetchUsers();
    }
  }, [currentUser]);

  if (currentUser.role !== 'super_admin') {
    return (
      <div className="bg-rose-950/15 border border-rose-500/20 rounded-2xl p-8 text-center space-y-4">
        <Shield className="w-12 h-12 text-rose-500 mx-auto animate-pulse" />
        <h2 className="text-lg font-bold text-rose-400">Restricted Access Control</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Only Super Administrator role credentials can access the user accounts directory and modify ERP permission settings.
        </p>
      </div>
    );
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password || !fullName || !role) {
      setErrorMsg('All mandatory parameters must be supplied');
      return;
    }

    try {
      const res = await authFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({ username, email, password, fullName, mobile, role, status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create user');

      setShowAddModal(false);
      clearForm();
      fetchUsers();
      triggerFeedback(`Registered user: ${data.user.fullName} successfully!`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to register account');
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const res = await authFetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'PUT',
        body: JSON.stringify({ fullName, mobile, role, status, email, username }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update user');

      setShowEditModal(false);
      setSelectedUser(null);
      fetchUsers();
      triggerFeedback(`Profile for ${data.user.fullName} successfully updated.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update user');
    }
  };

  const handleToggleStatus = async (user: UserRecord) => {
    try {
      const res = await authFetch(`/api/admin/users/${user.id}/toggle`, {
        method: 'PATCH'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to toggle activation state');

      fetchUsers();
      triggerFeedback(`Changed activation state for ${user.fullName} to ${data.status}.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle status');
    }
  };

  const handleAdminResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !newPassword) return;

    try {
      const res = await authFetch(`/api/admin/users/${selectedUser.id}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');

      setShowResetModal(false);
      setSelectedUser(null);
      setNewPassword('');
      triggerFeedback(data.message || 'Password altered successfully.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to apply new credentials');
    }
  };

  const handleDeleteUser = async (id: number, name: string) => {
    if (!confirm(`Are you certain you wish to completely delete user: "${name}"? This action is irreversible.`)) return;

    try {
      const res = await authFetch(`/api/admin/users/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to remove user');

      fetchUsers();
      triggerFeedback(`User record for ${name} removed from registry.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Deletion execution failed');
    }
  };

  const openEditModal = (user: UserRecord) => {
    setSelectedUser(user);
    setUsername(user.username);
    setEmail(user.email);
    setFullName(user.fullName);
    setMobile(user.mobile || '');
    setRole(user.role);
    setStatus(user.status);
    setShowEditModal(true);
  };

  const openResetModal = (user: UserRecord) => {
    setSelectedUser(user);
    setNewPassword('');
    setShowResetModal(true);
  };

  const clearForm = () => {
    setUsername('');
    setEmail('');
    setPassword('');
    setFullName('');
    setMobile('');
    setRole('student');
    setStatus('active');
  };

  // Roles available for allocation
  const rolesMap: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    principal: 'Principal',
    teacher: 'Teacher',
    accountant: 'Accountant',
    receptionist: 'Receptionist',
    student: 'Student',
    parent: 'Parent'
  };

  const filteredUsers = usersList.filter(u => {
    const q = searchQuery.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      (rolesMap[u.role] || u.role).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Alert Banners */}
      {errorMsg && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-semibold animate-pulse">
          ⚠️ {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Control Actions Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-4 rounded-2xl">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search credentials, email, role..."
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            clearForm();
            setShowAddModal(true);
          }}
          className="w-full sm:w-auto px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10"
        >
          <UserPlus className="w-4 h-4" />
          <span>Create User Account</span>
        </button>
      </div>

      {/* Database Listing Table */}
      <div className="bg-slate-900/20 border border-slate-900 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-slate-500 text-xs animate-pulse">
              Consulting PostgreSQL Users Directory...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs">
              No institutional profiles match the search parameters.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 text-[10px] uppercase tracking-wider text-slate-500 bg-slate-950/20">
                  <th className="py-4 px-6 font-bold">User Identity</th>
                  <th className="py-4 px-4 font-bold">Username</th>
                  <th className="py-4 px-4 font-bold">Assigned Role</th>
                  <th className="py-4 px-4 font-bold">Mobile Link</th>
                  <th className="py-4 px-4 font-bold">Last Sign In</th>
                  <th className="py-4 px-4 font-bold">Status</th>
                  <th className="py-4 px-6 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 text-xs">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <img 
                          src={u.profilePhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.fullName)}`} 
                          alt={u.fullName} 
                          className="w-8 h-8 rounded-lg object-cover border border-slate-800"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-200 truncate">{u.fullName}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-300 font-medium font-mono">{u.username}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                        u.role === 'super_admin' ? 'bg-purple-500/10 text-purple-400' :
                        u.role === 'admin' ? 'bg-indigo-500/10 text-indigo-400' :
                        u.role === 'principal' ? 'bg-rose-500/10 text-rose-400' :
                        u.role === 'teacher' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-400'
                      }`}>
                        {rolesMap[u.role] || u.role}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-400">{u.mobile || '—'}</td>
                    <td className="py-4 px-4 text-slate-400">
                      {u.lastLogin ? (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-indigo-400 shrink-0" />
                          <span>{new Date(u.lastLogin).toLocaleString()}</span>
                        </span>
                      ) : (
                        <span className="text-slate-600">Never</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(u)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all border ${
                          u.status === 'active' 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-rose-500/10 hover:border-rose-500/20 hover:text-rose-400' 
                            : 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-emerald-500/10 hover:border-emerald-500/20 hover:text-emerald-400'
                        }`}
                        title="Toggle Status"
                      >
                        <Power className="w-3 h-3 shrink-0" />
                        <span className="capitalize">{u.status}</span>
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openResetModal(u)}
                          className="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-slate-900 rounded-lg transition-colors"
                          title="Reset Password"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(u)}
                          className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
                          title="Edit Profile"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={u.id === currentUser.id}
                          onClick={() => handleDeleteUser(u.id, u.fullName)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            u.id === currentUser.id 
                              ? 'text-slate-800 cursor-not-allowed' 
                              : 'text-slate-500 hover:text-rose-400 hover:bg-rose-500/10'
                          }`}
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE USER MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 relative shadow-2xl animate-in fade-in zoom-in-95 duration-250">
            <h3 className="text-base font-bold text-white mb-1">Create Institutional User</h3>
            <p className="text-xs text-slate-400 mb-4">Assign administrative, faculty, or generic access roles in PostgreSQL.</p>
            
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g. Dr. Mishra"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="E.g. pmishra"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="E.g. mishra@sgm.edu"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Mobile Number</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="E.g. 94500xxxxx"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Access Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    {Object.entries(rolesMap).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Initial Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Secure institutional password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-950 border border-slate-800 text-slate-400 rounded-xl font-bold text-xs cursor-pointer hover:bg-slate-900"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs cursor-pointer hover:bg-indigo-500"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 relative shadow-2xl animate-in fade-in zoom-in-95 duration-250">
            <h3 className="text-base font-bold text-white mb-1">Update User Profile</h3>
            <p className="text-xs text-slate-400 mb-4">Modify permissions or record settings for {selectedUser.fullName}.</p>
            
            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Mobile Number</label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Access Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    {Object.entries(rolesMap).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedUser(null);
                  }}
                  className="px-4 py-2 bg-slate-950 border border-slate-800 text-slate-400 rounded-xl font-bold text-xs cursor-pointer hover:bg-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs cursor-pointer hover:bg-indigo-500"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESET PASSWORD MODAL */}
      {showResetModal && selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 relative shadow-2xl animate-in fade-in zoom-in-95 duration-250">
            <h3 className="text-base font-bold text-white mb-1">Administrative Credential Override</h3>
            <p className="text-xs text-slate-400 mb-4">Reset password for {selectedUser.fullName}.</p>
            
            <form onSubmit={handleAdminResetPassword} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">New Secure Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="w-4.5 h-4.5 text-slate-500" />
                  </div>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Input new password parameters"
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowResetModal(false);
                    setSelectedUser(null);
                  }}
                  className="px-4 py-2 bg-slate-950 border border-slate-800 text-slate-400 rounded-xl font-bold text-xs cursor-pointer hover:bg-slate-900"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs cursor-pointer hover:bg-indigo-500"
                >
                  Commit Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
