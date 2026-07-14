import React, { useState } from 'react';
import { 
  Landmark, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit, 
  ShieldAlert, 
  Lock, 
  UserPlus, 
  CheckCircle, 
  Globe, 
  Phone, 
  Mail, 
  Clock, 
  CreditCard, 
  Users, 
  GraduationCap 
} from 'lucide-react';
import { authFetch } from '../lib/auth-service.ts';

interface SaaSSchoolsModuleProps {
  saasStats: any;
  saasLoading: boolean;
  onRefresh: () => void;
  onManageSchool: (schoolId: string) => void;
  triggerToast: (msg: string) => void;
}

export default function SaaSSchoolsModule({ 
  saasStats, 
  saasLoading, 
  onRefresh, 
  onManageSchool, 
  triggerToast 
}: SaaSSchoolsModuleProps) {
  // Local state for search/filter
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showResetPwdModal, setShowResetPwdModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedSchool, setSelectedSchool] = useState<any>(null);

  // Form states for creating a school
  const [newSchool, setNewSchool] = useState({
    name: '',
    code: '',
    subdomain: '',
    logo: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    phone: '',
    email: '',
    website: '',
    subscriptionPlan: 'basic',
    subscriptionEnd: '',
    adminFullName: '',
    adminUsername: '',
    adminEmail: '',
    adminPassword: ''
  });

  // Form states for editing a school
  const [editSchool, setEditSchool] = useState({
    id: '',
    name: '',
    code: '',
    subdomain: '',
    logo: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    phone: '',
    email: '',
    website: '',
    status: 'active',
    subscriptionPlan: 'basic',
    subscriptionEnd: ''
  });

  // Form state for resetting admin password
  const [resetPwd, setResetPwd] = useState({
    adminUserId: null as number | null,
    adminUsername: '',
    adminFullName: '',
    newPassword: ''
  });

  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Handle Add School Submission
  const handleAddSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchool.name.trim() || !newSchool.code.trim() || !newSchool.adminUsername.trim() || !newSchool.adminPassword.trim()) {
      setFormError('Please fill in all mandatory fields');
      return;
    }

    try {
      setFormSubmitting(true);
      setFormError('');

      const res = await authFetch('/api/superadmin/schools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSchool)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create school');
      }

      triggerToast(`School "${newSchool.name}" registered successfully!`);
      setShowAddModal(false);
      onRefresh();

      // Reset form
      setNewSchool({
        name: '',
        code: '',
        subdomain: '',
        logo: '',
        address: '',
        city: '',
        state: '',
        country: 'India',
        phone: '',
        email: '',
        website: '',
        subscriptionPlan: 'basic',
        subscriptionEnd: '',
        adminFullName: '',
        adminUsername: '',
        adminEmail: '',
        adminPassword: ''
      });
    } catch (err: any) {
      setFormError(err.message || 'An error occurred during registration');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Edit School Submission
  const handleEditSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editSchool.name.trim() || !editSchool.code.trim()) {
      setFormError('School Name and Code are required');
      return;
    }

    try {
      setFormSubmitting(true);
      setFormError('');

      const res = await authFetch(`/api/superadmin/schools/${editSchool.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editSchool)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update school');
      }

      triggerToast(`School "${editSchool.name}" details updated!`);
      setShowEditModal(false);
      onRefresh();
    } catch (err: any) {
      setFormError(err.message || 'An error occurred during update');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Password Reset Submission
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwd.newPassword.trim() || !resetPwd.adminUserId) {
      setFormError('New password is required');
      return;
    }

    try {
      setFormSubmitting(true);
      setFormError('');

      const res = await authFetch(`/api/admin/users/${resetPwd.adminUserId}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: resetPwd.newPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset password');
      }

      triggerToast(`Password reset successfully for administrator "${resetPwd.adminFullName}"!`);
      setShowResetPwdModal(false);
    } catch (err: any) {
      setFormError(err.message || 'An error occurred during password reset');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Suspend/Activate Toggle Quick Button
  const handleToggleStatus = async (school: any) => {
    const newStatus = school.status === 'active' ? 'suspended' : 'active';
    try {
      const res = await authFetch(`/api/superadmin/schools/${school.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...school,
          status: newStatus
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to toggle status');
      }

      triggerToast(`School "${school.name}" status updated to ${newStatus}!`);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to change status');
    }
  };

  // Fetch School Admin User details to trigger password reset modal
  const handleOpenResetPwdModal = async (school: any) => {
    try {
      setFormError('');
      // Fetch users for this school and find the admin
      const res = await authFetch(`/api/admin/users?schoolId=${school.id}`);
      if (!res.ok) throw new Error('Failed to fetch school users');
      const usersList = await res.json();
      const schoolAdmin = usersList.find((u: any) => u.role === 'admin');

      if (!schoolAdmin) {
        alert('No designated administrator account was found for this school.');
        return;
      }

      setResetPwd({
        adminUserId: schoolAdmin.id,
        adminUsername: schoolAdmin.username,
        adminFullName: schoolAdmin.fullName,
        newPassword: ''
      });
      setShowResetPwdModal(true);
    } catch (err: any) {
      alert('Could not resolve administrator credentials for reset: ' + err.message);
    }
  };

  // Handle School Deletion Purge
  const handleDeleteSchool = async () => {
    if (!selectedSchool) return;
    try {
      setFormSubmitting(true);
      const res = await authFetch(`/api/superadmin/schools/${selectedSchool.id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete school');
      }

      triggerToast(`School "${selectedSchool.name}" and all operational data purged successfully.`);
      setShowDeleteModal(false);
      setSelectedSchool(null);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Deletion failed');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Open Edit school modal prefilled
  const handleOpenEditModal = (school: any) => {
    setEditSchool({
      id: school.id,
      name: school.name || '',
      code: school.code || '',
      subdomain: school.subdomain || '',
      logo: school.logo || '',
      address: school.address || '',
      city: school.city || '',
      state: school.state || '',
      country: school.country || 'India',
      phone: school.phone || '',
      email: school.email || '',
      website: school.website || '',
      status: school.status || 'active',
      subscriptionPlan: school.subscriptionPlan || 'basic',
      subscriptionEnd: school.subscriptionEnd ? new Date(school.subscriptionEnd).toISOString().split('T')[0] : ''
    });
    setFormError('');
    setShowEditModal(true);
  };

  // Format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: saasStats?.config?.defaultCurrency || 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  // Filter school list
  const schoolsList = saasStats?.schoolsList || [];
  const filteredSchools = schoolsList.filter((s: any) => {
    const matchesSearch = 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.subdomain && s.subdomain.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesPlan = planFilter === 'All' || s.subscriptionPlan === planFilter.toLowerCase();
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter.toLowerCase();

    return matchesSearch && matchesPlan && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* SaaS Dashboard Title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/20 p-6 border border-slate-900 rounded-3xl">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2.5">
            <Landmark className="w-5 h-5 text-indigo-400" />
            <span>SaaS Platform Administration</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Global operational overview of tenants, subscription lifecycles, and aggregated SaaS metrics.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError('');
            setShowAddModal(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/10 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Register New School</span>
        </button>
      </div>

      {/* SaaS Stat Cards Grid */}
      {saasLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-slate-900/40 h-28 border border-slate-900 rounded-3xl" />
          ))}
        </div>
      ) : saasStats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          
          <div className="bg-slate-900/40 border border-slate-900 p-5 rounded-3xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Active / Total Tenants</span>
              <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400">
                <Landmark className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-2xl font-black text-white">{saasStats.activeSchools} <span className="text-sm font-medium text-slate-500">/ {saasStats.totalSchools}</span></div>
              <p className="text-[9px] text-emerald-400 font-semibold mt-1">● Platform Gateway Online</p>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-900 p-5 rounded-3xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Aggregate Students</span>
              <div className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-2xl font-black text-white">{saasStats.totalStudents || 0}</div>
              <p className="text-[9px] text-slate-400 font-semibold mt-1">Across all school branches</p>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-900 p-5 rounded-3xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Registered Teachers</span>
              <div className="p-1.5 bg-amber-500/10 rounded-lg text-amber-400">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-2xl font-black text-white">{saasStats.totalTeachers || 0}</div>
              <p className="text-[9px] text-slate-400 font-semibold mt-1">Platform faculty personnel</p>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-900 p-5 rounded-3xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Platform Revenue</span>
              <div className="p-1.5 bg-pink-500/10 rounded-lg text-pink-400">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-2xl font-black text-white">{formatCurrency(saasStats.totalRevenue)}</div>
              <p className="text-[9px] text-indigo-400 font-semibold mt-1">{saasStats.totalCollections || 0} Collections recorded</p>
            </div>
          </div>

        </div>
      ) : null}

      {/* Subscription Breakdown & Quick Info */}
      {saasStats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900/20 border border-slate-900 p-6 rounded-3xl">
            <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-4">Subscription Tiers Breakdown</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-950/50 p-4 border border-slate-900/60 rounded-2xl text-center">
                <div className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Basic Tier</div>
                <div className="text-xl font-black text-white mt-1">{saasStats.plansBreakdown?.basic || 0}</div>
                <div className="text-[9px] text-slate-400 mt-0.5">Schools enrolled</div>
              </div>
              <div className="bg-slate-950/50 p-4 border border-slate-900/60 rounded-2xl text-center">
                <div className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Premium Tier</div>
                <div className="text-xl font-black text-indigo-400 mt-1">{saasStats.plansBreakdown?.premium || 0}</div>
                <div className="text-[9px] text-slate-400 mt-0.5">Schools enrolled</div>
              </div>
              <div className="bg-slate-950/50 p-4 border border-slate-900/60 rounded-2xl text-center">
                <div className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Enterprise Tier</div>
                <div className="text-xl font-black text-emerald-400 mt-1">{saasStats.plansBreakdown?.enterprise || 0}</div>
                <div className="text-[9px] text-slate-400 mt-0.5">Schools enrolled</div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-3xl flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-3">Subscription Warnings</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-400">Suspended/Inactive Tenants:</span>
                  <span className={`font-bold ${saasStats?.suspendedSchools > 0 ? 'text-rose-400' : 'text-slate-200'}`}>
                    {saasStats?.suspendedSchools || 0} Schools
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-400">Subscription Expired:</span>
                  <span className={`font-bold ${saasStats?.expiredSchools > 0 ? 'text-rose-400' : 'text-slate-200'}`}>
                    {saasStats?.expiredSchools || 0} Schools
                  </span>
                </div>
              </div>
            </div>
            <div className="border-t border-slate-900 pt-3 mt-3 flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase">
              <span>SaaS Core Engine:</span>
              <span className="text-indigo-400">v2.1 (Multi-Tenant Secure)</span>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar for Schools Table */}
      <div className="bg-slate-900/20 border border-slate-900 p-5 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search school name, code, subdomain..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-900 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-600/50 transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-400 font-bold">Tier:</span>
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="bg-slate-950 border border-slate-900 rounded-lg text-xs font-bold px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-600/50"
            >
              <option value="All">All Plans</option>
              <option value="Basic">Basic</option>
              <option value="Premium">Premium</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-bold">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-900 rounded-lg text-xs font-bold px-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-600/50"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tenant Workspaces List Table */}
      <div className="bg-slate-900/20 border border-slate-900 rounded-3xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-900 flex items-center justify-between">
          <h3 className="text-xs font-black tracking-wider text-slate-400 uppercase">Tenant school workspaces</h3>
          <span className="text-[10px] bg-slate-950/60 border border-slate-900 text-slate-400 px-2.5 py-1 rounded-full font-bold">
            Showing {filteredSchools.length} branches
          </span>
        </div>

        {saasLoading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            Scanning SaaS network registries...
          </div>
        ) : filteredSchools.length === 0 ? (
          <div className="p-12 text-center bg-slate-950/10">
            <Landmark className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-xs text-slate-400 font-bold">No registered school workspaces match your search filters.</p>
            <p className="text-[10px] text-slate-500 mt-1">Verify filters or register a new branch to expand the system.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-900/10 text-[10px] text-slate-400 font-black tracking-wider uppercase">
                  <th className="px-6 py-3.5">School / Branch Profile</th>
                  <th className="px-6 py-3.5">School Code</th>
                  <th className="px-6 py-3.5">Subdomain URL</th>
                  <th className="px-6 py-3.5">Subscription Tier</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 text-xs">
                {filteredSchools.map((school: any) => {
                  const isExpired = school.subscriptionEnd && new Date(school.subscriptionEnd).getTime() < Date.now();
                  const statusColor = school.status === 'active' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15' 
                    : 'bg-rose-500/10 text-rose-400 border-rose-500/15';

                  return (
                    <tr key={school.id} className="hover:bg-slate-900/10 transition-colors">
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex-shrink-0 flex items-center justify-center">
                            {school.logo ? (
                              <img src={school.logo} alt="Logo" className="w-full h-full object-cover" />
                            ) : (
                              <Landmark className="w-4 h-4 text-indigo-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-white leading-snug">{school.name}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">Registered: {new Date(school.createdAt).toLocaleDateString()}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className="font-mono text-xs font-bold text-slate-300 bg-slate-950 border border-slate-900 px-2 py-0.5 rounded-lg">
                          {school.code}
                        </span>
                      </td>
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                          <Globe className="w-3.5 h-3.5 text-slate-500" />
                          <span>{school.subdomain}.sgm.edu</span>
                        </div>
                      </td>
                      <td className="px-6 py-4.5">
                        <div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border capitalize ${
                            school.subscriptionPlan === 'enterprise' 
                              ? 'bg-purple-500/10 text-purple-400 border-purple-500/15' 
                              : school.subscriptionPlan === 'premium' 
                                ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/15' 
                                : 'bg-slate-500/10 text-slate-300 border-slate-500/15'
                          }`}>
                            {school.subscriptionPlan}
                          </span>
                          <div className={`text-[9px] mt-1 font-semibold ${isExpired ? 'text-rose-400' : 'text-slate-500'}`}>
                            Expiry: {school.subscriptionEnd ? new Date(school.subscriptionEnd).toLocaleDateString() : 'Lifetime'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border uppercase ${statusColor}`}>
                          {school.status}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 text-right space-x-1.5">
                        <button
                          type="button"
                          onClick={() => onManageSchool(school.id)}
                          className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/10 hover:border-transparent text-indigo-400 hover:text-white rounded-lg text-[11px] font-bold transition-all"
                        >
                          Manage Operations
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(school)}
                          className={`p-1.5 border rounded-lg transition-colors inline-flex items-center justify-center ${
                            school.status === 'active'
                              ? 'border-rose-900/30 bg-rose-900/10 text-rose-400 hover:bg-rose-950'
                              : 'border-emerald-900/30 bg-emerald-900/10 text-emerald-400 hover:bg-emerald-950'
                          }`}
                          title={school.status === 'active' ? 'Suspend School Workspace' : 'Activate School Workspace'}
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenResetPwdModal(school)}
                          className="p-1.5 border border-slate-800 bg-slate-900/40 text-slate-400 hover:text-white rounded-lg transition-colors inline-flex items-center justify-center"
                          title="Reset School Admin Password"
                        >
                          <Lock className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(school)}
                          className="p-1.5 border border-slate-800 bg-slate-900/40 text-slate-400 hover:text-indigo-400 rounded-lg transition-colors inline-flex items-center justify-center"
                          title="Edit School Details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSchool(school);
                            setShowDeleteModal(true);
                          }}
                          className="p-1.5 border border-slate-800 bg-slate-900/40 text-slate-500 hover:text-rose-400 hover:border-rose-900/30 rounded-lg transition-colors inline-flex items-center justify-center"
                          title="Purge School Workspace"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ======================================= */}
      {/* MODAL: REGISTER NEW SCHOOL BRANCH */}
      {/* ======================================= */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" />
                <span>Register & Provision New Tenant School</span>
              </h3>
              <button 
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-500 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddSchool} className="space-y-6">
              
              {/* Section A: School Profile */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 tracking-wider uppercase border-b border-slate-800 pb-1">1. School Profile & Settings</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">School Name <span className="text-rose-400">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Oakridge International School"
                      value={newSchool.name}
                      onChange={(e) => setNewSchool({ ...newSchool, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">School Code (Unique) <span className="text-rose-400">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. OAK101"
                      value={newSchool.code}
                      onChange={(e) => setNewSchool({ ...newSchool, code: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Subdomain (optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. oakridge"
                      value={newSchool.subdomain}
                      onChange={(e) => setNewSchool({ ...newSchool, subdomain: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">School Logo URL</label>
                    <input
                      type="text"
                      placeholder="e.g. https://domain.com/logo.png"
                      value={newSchool.logo}
                      onChange={(e) => setNewSchool({ ...newSchool, logo: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Email Address</label>
                    <input
                      type="email"
                      placeholder="e.g. info@oakridge.edu"
                      value={newSchool.email}
                      onChange={(e) => setNewSchool({ ...newSchool, email: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Phone Number</label>
                    <input
                      type="text"
                      placeholder="e.g. +91 98765 43210"
                      value={newSchool.phone}
                      onChange={(e) => setNewSchool({ ...newSchool, phone: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Address Location</label>
                    <input
                      type="text"
                      placeholder="e.g. 100 Financial Road, Sector 5"
                      value={newSchool.address}
                      onChange={(e) => setNewSchool({ ...newSchool, address: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">City</label>
                    <input
                      type="text"
                      placeholder="e.g. Gurgaon"
                      value={newSchool.city}
                      onChange={(e) => setNewSchool({ ...newSchool, city: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">State</label>
                    <input
                      type="text"
                      placeholder="e.g. Haryana"
                      value={newSchool.state}
                      onChange={(e) => setNewSchool({ ...newSchool, state: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>
                </div>
              </div>

              {/* Section B: Subscription settings */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 tracking-wider uppercase border-b border-slate-800 pb-1">2. Subscription Plan</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">SaaS License Plan</label>
                    <select
                      value={newSchool.subscriptionPlan}
                      onChange={(e) => setNewSchool({ ...newSchool, subscriptionPlan: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="basic">Basic SaaS</option>
                      <option value="premium">Premium SaaS</option>
                      <option value="enterprise">Enterprise SaaS</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Subscription Expiry Date</label>
                    <input
                      type="date"
                      value={newSchool.subscriptionEnd}
                      onChange={(e) => setNewSchool({ ...newSchool, subscriptionEnd: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>
                </div>
              </div>

              {/* Section C: School Admin User Account */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 tracking-wider uppercase border-b border-slate-800 pb-1">3. School Admin User Credentials</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Admin Full Name <span className="text-rose-400">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Ramesh Chawla"
                      value={newSchool.adminFullName}
                      onChange={(e) => setNewSchool({ ...newSchool, adminFullName: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Admin Username <span className="text-rose-400">*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ramesh_admin"
                      value={newSchool.adminUsername}
                      onChange={(e) => setNewSchool({ ...newSchool, adminUsername: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Admin Email Address <span className="text-rose-400">*</span></label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. admin@oakridge.edu"
                      value={newSchool.adminEmail}
                      onChange={(e) => setNewSchool({ ...newSchool, adminEmail: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Admin Portal Password <span className="text-rose-400">*</span></label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={newSchool.adminPassword}
                      onChange={(e) => setNewSchool({ ...newSchool, adminPassword: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-800 hover:bg-slate-900 text-slate-400 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                >
                  {formSubmitting ? 'Provisioning SaaS Workspace...' : 'Register & Launch Branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* MODAL: EDIT SCHOOL DETAILS */}
      {/* ======================================= */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Edit className="w-4 h-4 text-indigo-400" />
                <span>Edit Tenant School Details</span>
              </h3>
              <button 
                type="button"
                onClick={() => setShowEditModal(false)}
                className="text-slate-500 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleEditSchool} className="space-y-6">
              
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 tracking-wider uppercase border-b border-slate-800 pb-1">School Profile Settings</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">School Name</label>
                    <input
                      type="text"
                      required
                      value={editSchool.name}
                      onChange={(e) => setEditSchool({ ...editSchool, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">School Code</label>
                    <input
                      type="text"
                      required
                      value={editSchool.code}
                      onChange={(e) => setEditSchool({ ...editSchool, code: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Subdomain Prefix</label>
                    <input
                      type="text"
                      value={editSchool.subdomain}
                      onChange={(e) => setEditSchool({ ...editSchool, subdomain: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">School Logo URL</label>
                    <input
                      type="text"
                      value={editSchool.logo}
                      onChange={(e) => setEditSchool({ ...editSchool, logo: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Contact Email</label>
                    <input
                      type="email"
                      value={editSchool.email}
                      onChange={(e) => setEditSchool({ ...editSchool, email: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Contact Phone</label>
                    <input
                      type="text"
                      value={editSchool.phone}
                      onChange={(e) => setEditSchool({ ...editSchool, phone: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">SaaS License Plan</label>
                    <select
                      value={editSchool.subscriptionPlan}
                      onChange={(e) => setEditSchool({ ...editSchool, subscriptionPlan: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="basic">Basic SaaS</option>
                      <option value="premium">Premium SaaS</option>
                      <option value="enterprise">Enterprise SaaS</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Subscription Expiry Date</label>
                    <input
                      type="date"
                      value={editSchool.subscriptionEnd}
                      onChange={(e) => setEditSchool({ ...editSchool, subscriptionEnd: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Tenant Status</label>
                    <select
                      value={editSchool.status}
                      onChange={(e) => setEditSchool({ ...editSchool, status: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="active">Active / Active</option>
                      <option value="suspended">Suspended / Blocked</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-slate-800 hover:bg-slate-900 text-slate-400 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                >
                  {formSubmitting ? 'Saving modifications...' : 'Save modifications'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* MODAL: RESET ADMIN PASSWORD */}
      {/* ======================================= */}
      {showResetPwdModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-400" />
                <span>Reset Administrator Password</span>
              </h3>
              <button 
                type="button"
                onClick={() => setShowResetPwdModal(false)}
                className="text-slate-500 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-400">
                  Target Account: <span className="text-white">{resetPwd.adminFullName} ({resetPwd.adminUsername})</span>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">New Secure Password</label>
                  <input
                    type="password"
                    required
                    placeholder="Provide a new login password"
                    value={resetPwd.newPassword}
                    onChange={(e) => setResetPwd({ ...resetPwd, newPassword: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-600/50"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowResetPwdModal(false)}
                  className="px-4 py-2 border border-slate-800 hover:bg-slate-900 text-slate-400 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                >
                  {formSubmitting ? 'Resetting password...' : 'Apply password change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* MODAL: PURGE/DELETE SCHOOL CONFIRMATION */}
      {/* ======================================= */}
      {showDeleteModal && selectedSchool && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-rose-950/40 rounded-3xl w-full max-w-md shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-sm font-black text-rose-400 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" />
                <span>Confirm School Workspace Deletion</span>
              </h3>
              <button 
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="text-slate-500 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed">
                You are about to securely and permanently purge <span className="font-extrabold text-white">"{selectedSchool.name}"</span> ({selectedSchool.code}) from the SGM multi-school registry.
              </p>
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[11px] text-rose-400 font-semibold space-y-1.5">
                <p>⚠️ CRITICAL DANGER WARNING:</p>
                <p>This action is irreversible. All records belonging to this school, including students, teachers, billing invoices, salary slips, attendance registers, timetables, exam metrics, and user profiles will be deleted permanently.</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-slate-800 hover:bg-slate-900 text-slate-400 rounded-xl text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteSchool}
                disabled={formSubmitting}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
              >
                {formSubmitting ? 'Purging Tenant...' : 'I Understand, Purge Tenant'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
