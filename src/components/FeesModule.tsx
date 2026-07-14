import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Plus, 
  Trash2, 
  Edit, 
  Search, 
  CheckCircle, 
  X, 
  Filter, 
  Printer, 
  Copy, 
  RefreshCw, 
  History, 
  AlertCircle,
  FileText,
  DollarSign,
  TrendingUp,
  Percent,
  Check,
  Award,
  Users
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  AppUser, 
  Student, 
  FeeInvoice, 
  FeeCategory, 
  FeeStructure, 
  StudentFeeAssignment, 
  FeeEditHistory 
} from '../types';
import PrintableFeeSlipModal from './PrintableFeeSlipModal';
import { authFetch, getJsonResponse } from '../lib/auth-service.ts';

interface FeesModuleProps {
  user: AppUser;
  students: Student[];
  triggerToast: (msg: string) => void;
}

type SubTabType = 'structures' | 'categories' | 'assignments' | 'collection' | 'reports' | 'history';

export default function FeesModule({ user, students, triggerToast }: FeesModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>('structures');
  const isReadOnly = user.role === 'teacher';
  const isAccountant = user.role === 'accountant';

  // State arrays from DB APIs
  const [categories, setCategories] = useState<FeeCategory[]>([]);
  const [structures, setStructures] = useState<FeeStructure[]>([]);
  const [assignments, setAssignments] = useState<StudentFeeAssignment[]>([]);
  const [history, setHistory] = useState<FeeEditHistory[]>([]);
  const [invoices, setInvoices] = useState<FeeInvoice[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Modals
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showStructureModal, setShowStructureModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [selectedInvoiceForSlip, setSelectedInvoiceForSlip] = useState<FeeInvoice | null>(null);

  // Category Form State
  const [categoryForm, setCategoryForm] = useState({ id: '', name: '', description: '' });

  // Structure Form State
  const [structureForm, setStructureForm] = useState({
    id: '',
    name: '',
    academicSession: '2026-2027',
    gradeClass: 'Grade 10-A',
    section: '',
    status: 'active',
    items: [] as Array<{ feeCategoryId: string; amount: string; schedule: string; dueDate: string }>
  });
  const [updateExistingInvoices, setUpdateExistingInvoices] = useState(false);

  // Assignment Form State
  const [assignmentForm, setAssignmentForm] = useState({
    targetType: 'individual', // 'individual' | 'class'
    studentId: '',
    gradeClass: 'Grade 10-A',
    feeStructureId: '',
    discountType: 'none', // 'none' | 'percentage' | 'fixed' | 'scholarship' | 'sibling'
    discountValue: '0'
  });

  // Invoice Filters
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [invoiceFilterStatus, setInvoiceFilterStatus] = useState('All');
  const [assignmentSearch, setAssignmentSearch] = useState('');

  // Fetch all necessary tables on load
  const loadModuleData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Categories
      const catRes = await authFetch('/api/fees/categories');
      if (catRes.ok) {
        const data = await getJsonResponse(catRes);
        setCategories(data);
      }

      // 2. Fetch Structures
      const structRes = await authFetch('/api/fees/structures');
      if (structRes.ok) {
        const data = await getJsonResponse(structRes);
        setStructures(data);
      }

      // 3. Fetch Assignments
      const assignRes = await authFetch('/api/fees/assignments');
      if (assignRes.ok) {
        const data = await getJsonResponse(assignRes);
        setAssignments(data);
      }

      // 4. Fetch History
      const histRes = await authFetch('/api/fees/history');
      if (histRes.ok) {
        const data = await getJsonResponse(histRes);
        setHistory(data);
      }

      // 5. Fetch Invoices from baseline system
      const invRes = await authFetch('/api/invoices');
      if (invRes.ok) {
        const data = await getJsonResponse(invRes);
        setInvoices(data);
      }
    } catch (err) {
      console.error('Failed to load fee backend modules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModuleData();
  }, []);

  // --- CATEGORIES CRUD handlers ---
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) return;

    try {
      const isEdit = !!categoryForm.id;
      const url = isEdit ? `/api/fees/categories/${categoryForm.id}` : '/api/fees/categories';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await authFetch(url, {
        method,
        body: JSON.stringify({ name: categoryForm.name, description: categoryForm.description })
      });

      if (res.ok) {
        triggerToast(isEdit ? 'Category updated successfully!' : 'Custom fee category created!');
        setShowCategoryModal(false);
        setCategoryForm({ id: '', name: '', description: '' });
        loadModuleData();
      } else {
        const errData = await getJsonResponse(res);
        triggerToast(errData.error || 'Failed to save category');
      }
    } catch (err) {
      triggerToast('Network error saving category');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this fee category?')) return;
    try {
      const res = await authFetch(`/api/fees/categories/${id}`, { method: 'DELETE' });
      if (res.ok) {
        triggerToast('Fee category deleted');
        loadModuleData();
      } else {
        const errData = await getJsonResponse(res);
        triggerToast(errData.error || 'Failed to delete category');
      }
    } catch (err) {
      triggerToast('Error deleting category');
    }
  };

  // --- STRUCTURES CRUD handlers ---
  const handleSaveStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!structureForm.name.trim() || structureForm.items.length === 0) {
      triggerToast('Structure name and at least one fee item row is required');
      return;
    }

    try {
      const isEdit = !!structureForm.id;
      const url = isEdit ? `/api/fees/structures/${structureForm.id}` : '/api/fees/structures';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await authFetch(url, {
        method,
        body: JSON.stringify({
          name: structureForm.name,
          academicSession: structureForm.academicSession,
          gradeClass: structureForm.gradeClass,
          section: structureForm.section,
          status: structureForm.status,
          items: structureForm.items,
          updateExistingInvoices
        })
      });

      if (res.ok) {
        triggerToast(isEdit ? 'Structure updated and history logged!' : 'Fee structure created successfully!');
        setShowStructureModal(false);
        setUpdateExistingInvoices(false);
        loadModuleData();
      } else {
        const errData = await getJsonResponse(res);
        triggerToast(errData.error || 'Failed to save structure');
      }
    } catch (err) {
      triggerToast('Error saving structure setup');
    }
  };

  const handleDuplicateStructure = async (id: string) => {
    try {
      const res = await authFetch(`/api/fees/structures/${id}/duplicate`, { method: 'POST' });
      if (res.ok) {
        triggerToast('Structure cloned successfully!');
        loadModuleData();
      } else {
        triggerToast('Failed to duplicate structure');
      }
    } catch (err) {
      triggerToast('Network error during duplication');
    }
  };

  const handleToggleStructureStatus = async (id: string) => {
    try {
      const res = await authFetch(`/api/fees/structures/${id}/toggle`, { method: 'PATCH' });
      if (res.ok) {
        triggerToast('Status toggled');
        loadModuleData();
      }
    } catch (err) {
      triggerToast('Failed to toggle status');
    }
  };

  const handleDeleteStructure = async (id: string) => {
    if (!window.confirm('Deleting this structure will also delete its items and past assignments. Continue?')) return;
    try {
      const res = await authFetch(`/api/fees/structures/${id}`, { method: 'DELETE' });
      if (res.ok) {
        triggerToast('Fee structure deleted completely');
        loadModuleData();
      } else {
        triggerToast('Failed to delete structure');
      }
    } catch (err) {
      triggerToast('Network error deleting structure');
    }
  };

  // --- ASSIGNMENTS handlers ---
  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentForm.feeStructureId) {
      triggerToast('Please select a fee structure first');
      return;
    }

    try {
      const res = await authFetch('/api/fees/assignments', {
        method: 'POST',
        body: JSON.stringify(assignmentForm)
      });

      if (res.ok) {
        const data = await getJsonResponse(res);
        triggerToast(data.message || 'Assigned and invoices generated!');
        setShowAssignmentModal(false);
        setAssignmentForm({
          targetType: 'individual',
          studentId: '',
          gradeClass: 'Grade 10-A',
          feeStructureId: '',
          discountType: 'none',
          discountValue: '0'
        });
        loadModuleData();
      } else {
        const errData = await getJsonResponse(res);
        triggerToast(errData.error || 'Failed to complete assignment');
      }
    } catch (err) {
      triggerToast('Network error during assignment creation');
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!window.confirm('Remove this assignment log record? (Invoices already issued will remain pending)')) return;
    try {
      const res = await authFetch(`/api/fees/assignments/${id}`, { method: 'DELETE' });
      if (res.ok) {
        triggerToast('Assignment history removed');
        loadModuleData();
      }
    } catch (err) {
      triggerToast('Failed to remove assignment');
    }
  };

  // --- COLLECTION HANDLERS (Settle invoice offline) ---
  const handleMarkPaid = async (id: string) => {
    try {
      const res = await authFetch(`/api/invoices/${id}/pay`, {
        method: 'POST',
        body: JSON.stringify({ paymentMethod: 'cash' })
      });
      if (res.ok) {
        triggerToast('Receipt logged & fee marked paid!');
        loadModuleData();
      }
    } catch (err) {
      triggerToast('Error updating invoice');
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (!window.confirm('Delete this invoice permanently?')) return;
    try {
      const res = await authFetch(`/api/invoices/${id}`, { method: 'DELETE' });
      if (res.ok) {
        triggerToast('Invoice deleted');
        loadModuleData();
      }
    } catch (err) {
      triggerToast('Error deleting invoice');
    }
  };

  // --- REPORT STATS COMPUTATION ---
  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalCollected = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0);
  const totalOutstanding = totalInvoiced - totalCollected;
  const collectionRate = totalInvoiced > 0 ? (totalCollected / totalInvoiced) * 100 : 100;

  // Recharts: Billed vs Collected by Class
  const classStats = React.useMemo(() => {
    const statsMap: Record<string, { name: string; billed: number; collected: number }> = {};
    invoices.forEach(inv => {
      const cls = inv.gradeClass || 'General';
      if (!statsMap[cls]) statsMap[cls] = { name: cls, billed: 0, collected: 0 };
      statsMap[cls].billed += inv.amount;
      if (inv.status === 'paid') statsMap[cls].collected += inv.amount;
    });
    return Object.values(statsMap);
  }, [invoices]);

  // Recharts: Category-wise breakdown
  const categoryChartData = React.useMemo(() => {
    const breakdown: Record<string, number> = {};
    invoices.forEach(inv => {
      // Find what category names we have in custom structures
      const matchedCat = categories.find(c => inv.invoiceNo.toLowerCase().includes(c.name.toLowerCase()));
      const key = matchedCat ? matchedCat.name : 'Tuition & Academic';
      breakdown[key] = (breakdown[key] || 0) + inv.amount;
    });
    
    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6', '#a855f7', '#f43f5e'];
    return Object.entries(breakdown).map(([name, value], index) => ({
      name,
      value,
      color: COLORS[index % COLORS.length]
    }));
  }, [invoices, categories]);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-4">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
        <span className="font-mono text-xs">Syncing fee ledger...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* 1. Header with Breadcrumb and Sub-nav tabs */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-indigo-400" />
            <span>School Fees, Schedules & Billing Engine</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Configure multi-tenant billing classes, create fee matrices, track collections, and audit logs.
          </p>
        </div>

        {/* Action Buttons based on roles */}
        {!isReadOnly && !isAccountant && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setCategoryForm({ id: '', name: '', description: '' });
                setShowCategoryModal(true);
              }}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-slate-800 font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Category</span>
            </button>
            <button
              onClick={() => {
                setStructureForm({
                  id: '',
                  name: '',
                  academicSession: '2026-2027',
                  gradeClass: 'Grade 10-A',
                  section: '',
                  status: 'active',
                  items: [{ feeCategoryId: categories[0]?.id || '', amount: '1200', schedule: 'monthly', dueDate: '' }]
                });
                setShowStructureModal(true);
              }}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-800 font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Define Fee Structure</span>
            </button>
            <button
              onClick={() => {
                setAssignmentForm({
                  targetType: 'individual',
                  studentId: '',
                  gradeClass: 'Grade 10-A',
                  feeStructureId: structures[0]?.id || '',
                  discountType: 'none',
                  discountValue: '0'
                });
                setShowAssignmentModal(true);
              }}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-indigo-600/15"
            >
              <Users className="w-4 h-4" />
              <span>Assign Fee Matrix</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Sub-Tabs Bar */}
      <div className="flex overflow-x-auto border-b border-slate-900/60 scrollbar-none">
        {[
          { id: 'structures', label: 'Fee Structures', icon: CreditCard },
          { id: 'categories', label: 'Fee Categories', icon: FileText },
          { id: 'assignments', label: 'Student Fee Assignments', icon: Users },
          { id: 'collection', label: 'Fee Collection', icon: DollarSign },
          { id: 'reports', label: 'Fee Reports', icon: TrendingUp },
          { id: 'history', label: 'Audit Logs', icon: History }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as SubTabType)}
              className={`pb-3 px-5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                isActive 
                  ? 'border-indigo-500 text-indigo-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. SUBTAB CONTENT PANELS */}
      <div className="space-y-6">
        
        {/* ==================== T1: STRUCTURES ==================== */}
        {activeSubTab === 'structures' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {structures.map(struct => (
              <div key={struct.id} className="bg-slate-900/20 border border-slate-900 rounded-3xl p-6 space-y-4 relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase mb-1 tracking-wider ${
                        struct.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-400'
                      }`}>
                        {struct.status}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-100 leading-snug">{struct.name}</h3>
                      <p className="text-[10px] text-slate-400 font-bold font-mono uppercase mt-0.5">{struct.academicSession} • {struct.gradeClass}</p>
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono shrink-0">{struct.id}</span>
                  </div>

                  {/* Items list inside card */}
                  <div className="border-t border-slate-900 mt-4 pt-4 space-y-2">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Fee Particulars Breakup:</span>
                    <div className="space-y-2 text-xs">
                      {struct.items?.map(item => {
                        const cat = categories.find(c => c.id === item.feeCategoryId);
                        return (
                          <div key={item.id} className="flex justify-between items-center text-slate-300">
                            <span className="font-medium truncate max-w-[150px]">{cat?.name || 'Academic Fee'}</span>
                            <div className="text-right">
                              <span className="font-extrabold text-white font-mono">${item.amount}</span>
                              <span className="text-[9px] text-slate-500 block capitalize">{item.schedule}</span>
                            </div>
                          </div>
                        );
                      })}
                      {(!struct.items || struct.items.length === 0) && (
                        <div className="text-slate-500 text-[11px] italic">No item breakdowns defined.</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions row */}
                <div className="border-t border-slate-900/80 pt-4 flex items-center justify-between gap-2 mt-4">
                  <div className="flex items-center gap-1">
                    {!isReadOnly && !isAccountant && (
                      <button
                        onClick={() => {
                          const itemsForm = (struct.items || []).map(i => ({
                            feeCategoryId: i.feeCategoryId,
                            amount: String(i.amount),
                            schedule: i.schedule,
                            dueDate: i.dueDate || ''
                          }));
                          setStructureForm({
                            id: struct.id,
                            name: struct.name,
                            academicSession: struct.academicSession,
                            gradeClass: struct.gradeClass,
                            section: struct.section || '',
                            status: struct.status,
                            items: itemsForm
                          });
                          setShowStructureModal(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
                        title="Edit Structure"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {!isReadOnly && !isAccountant && (
                      <button
                        onClick={() => handleDuplicateStructure(struct.id)}
                        className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-900 rounded-lg transition-colors"
                        title="Duplicate Structure Matrix"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {!isReadOnly && !isAccountant && (
                      <button
                        onClick={() => handleToggleStructureStatus(struct.id)}
                        className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-900 rounded-lg transition-colors"
                        title="Toggle status"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {!isReadOnly && !isAccountant && (
                    <button
                      onClick={() => handleDeleteStructure(struct.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="Delete Matrix Completely"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {structures.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-500 italic text-xs bg-slate-900/10 border border-dashed border-slate-900 rounded-3xl">
                No active fee structure profiles found. Create one above.
              </div>
            )}
          </div>
        )}

        {/* ==================== T2: CATEGORIES ==================== */}
        {activeSubTab === 'categories' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map(cat => (
              <div key={cat.id} className="bg-slate-900/20 border border-slate-900 rounded-3xl p-5 space-y-3 relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                      cat.isSystem === 'true' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {cat.isSystem === 'true' ? 'System' : 'Custom'}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">{cat.id}</span>
                  </div>
                  <h3 className="font-extrabold text-slate-200 text-sm mt-1">{cat.name}</h3>
                  <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">{cat.description || 'No description provided.'}</p>
                </div>

                {!isReadOnly && !isAccountant && cat.isSystem !== 'true' && (
                  <div className="border-t border-slate-900/60 pt-3 mt-4 flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setCategoryForm({ id: cat.id, name: cat.name, description: cat.description || '' });
                        setShowCategoryModal(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
                      title="Edit Category Details"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="Delete Category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ==================== T3: ASSIGNMENTS ==================== */}
        {activeSubTab === 'assignments' && (
          <div className="space-y-4">
            
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-4 rounded-3xl">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={assignmentSearch}
                  onChange={(e) => setAssignmentSearch(e.target.value)}
                  placeholder="Search student assignments..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="text-[11px] text-slate-400 font-medium">
                Total assigned classes/students: <span className="font-extrabold text-white font-mono">{assignments.length}</span>
              </div>
            </div>

            <div className="bg-slate-900/20 border border-slate-900 rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 text-[10px] uppercase tracking-wider text-slate-500 bg-slate-950/20">
                      <th className="py-4 px-6 font-bold">Assigned Student</th>
                      <th className="py-4 px-4 font-bold">Class Section</th>
                      <th className="py-4 px-4 font-bold">Fee Matrix Structure</th>
                      <th className="py-4 px-4 font-bold">Discount Level</th>
                      <th className="py-4 px-4 font-bold">Registered Date</th>
                      <th className="py-4 px-6 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60">
                    {assignments
                      .filter(assign => {
                        const student = students.find(s => s.id === assign.studentId);
                        const struct = structures.find(st => st.id === assign.feeStructureId);
                        return (
                          (student && student.name.toLowerCase().includes(assignmentSearch.toLowerCase())) ||
                          (struct && struct.name.toLowerCase().includes(assignmentSearch.toLowerCase())) ||
                          assign.studentId.toLowerCase().includes(assignmentSearch.toLowerCase())
                        );
                      })
                      .map(assign => {
                        const student = students.find(s => s.id === assign.studentId);
                        const struct = structures.find(st => st.id === assign.feeStructureId);

                        return (
                          <tr key={assign.id} className="hover:bg-slate-900/10 transition-colors">
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 bg-indigo-500/10 text-indigo-400 font-bold text-[10px] rounded-lg flex items-center justify-center shrink-0">
                                  {student?.name.charAt(0) || 'S'}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-200">{student?.name || 'SGM Student'}</div>
                                  <div className="text-[10px] text-slate-500 font-mono">{assign.studentId}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-slate-400 font-medium">{student?.gradeClass || 'N/A'}</td>
                            <td className="py-4 px-4 font-bold text-slate-300">{struct?.name || 'Institutional Setup'}</td>
                            <td className="py-4 px-4">
                              {assign.discountType && assign.discountType !== 'none' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/10 rounded-md text-[10px] font-black text-emerald-400 uppercase">
                                  {assign.discountType}: {assign.discountType === 'percentage' || assign.discountType === 'scholarship' ? `${assign.discountValue}%` : `$${assign.discountValue}`}
                                </span>
                              ) : (
                                <span className="text-slate-500 italic">None (Standard Billed)</span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-slate-400 font-medium">{new Date(assign.createdAt).toLocaleDateString()}</td>
                            <td className="py-4 px-6 text-right">
                              {!isReadOnly && !isAccountant && (
                                <button
                                  onClick={() => handleDeleteAssignment(assign.id)}
                                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors cursor-pointer"
                                  title="Remove Assignment"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}

                    {assignments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500 italic">No assigned students logged yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== T4: COLLECTION (INVOICES) ==================== */}
        {activeSubTab === 'collection' && (
          <div className="space-y-4">
            
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/20 border border-slate-900 p-4 rounded-3xl">
              
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={invoiceSearch}
                    onChange={(e) => setInvoiceSearch(e.target.value)}
                    placeholder="Search invoice no, name..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-500" />
                  <select
                    value={invoiceFilterStatus}
                    onChange={(e) => setInvoiceFilterStatus(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl text-xs px-3 py-2 text-slate-300 focus:outline-none font-medium"
                  >
                    <option value="All">All Invoices</option>
                    <option value="paid">Paid Only</option>
                    <option value="pending">Pending Only</option>
                    <option value="overdue">Overdue Only</option>
                  </select>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 font-medium">
                Showing <span className="font-extrabold text-white font-mono">{invoices.length}</span> invoices issued
              </div>
            </div>

            <div className="bg-slate-900/20 border border-slate-900 rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-900 text-[10px] uppercase tracking-wider text-slate-500 bg-slate-950/20">
                      <th className="py-4 px-6 font-bold">Invoice Ref No</th>
                      <th className="py-4 px-4 font-bold">Student Payer</th>
                      <th className="py-4 px-4 font-bold">Grade Class</th>
                      <th className="py-4 px-4 font-bold">Due Date</th>
                      <th className="py-4 px-4 font-bold">Billing Amount</th>
                      <th className="py-4 px-4 font-bold">Status</th>
                      <th className="py-4 px-6 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60">
                    {invoices
                      .filter(inv => {
                        const matchesSearch = inv.invoiceNo.toLowerCase().includes(invoiceSearch.toLowerCase()) || 
                                              inv.studentName.toLowerCase().includes(invoiceSearch.toLowerCase()) || 
                                              inv.studentId.toLowerCase().includes(invoiceSearch.toLowerCase());
                        const matchesStatus = invoiceFilterStatus === 'All' || inv.status === invoiceFilterStatus;
                        return matchesSearch && matchesStatus;
                      })
                      .map(inv => (
                        <tr key={inv.id} className="hover:bg-slate-900/10 transition-colors">
                          <td className="py-4 px-6 font-mono font-bold text-slate-200">{inv.invoiceNo}</td>
                          <td className="py-4 px-4">
                            <div className="font-bold text-slate-300">{inv.studentName}</div>
                            <div className="text-[10px] text-slate-500 font-mono">{inv.studentId}</div>
                          </td>
                          <td className="py-4 px-4 text-slate-400 font-medium">{inv.gradeClass}</td>
                          <td className="py-4 px-4 text-slate-400 font-medium">{inv.dueDate}</td>
                          <td className="py-4 px-4 font-extrabold text-white font-mono">${inv.amount}</td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                              inv.status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                            }`}>
                              {inv.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {inv.status !== 'paid' && !isReadOnly && (
                                <button
                                  onClick={() => handleMarkPaid(inv.id)}
                                  className="px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500 hover:text-white border border-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                                >
                                  Collect Offline Fee
                                </button>
                              )}
                              {inv.status === 'paid' && (
                                <span className="text-[10px] text-slate-500 font-bold italic mr-2">SGM Paid Receipt Registered</span>
                              )}
                              
                              <button
                                onClick={() => setSelectedInvoiceForSlip(inv)}
                                className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-600 hover:text-white border border-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Print Slip</span>
                              </button>

                              {!isReadOnly && !isAccountant && (
                                <button
                                  onClick={() => handleDeleteInvoice(inv.id)}
                                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== T5: REPORTS ==================== */}
        {activeSubTab === 'reports' && (
          <div className="space-y-6">
            
            {/* 1. Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900/20 border border-slate-900 p-5 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Overall Billed Fees</span>
                <div className="text-xl font-black text-slate-100 font-mono mt-1">${totalInvoiced.toLocaleString()}</div>
                <p className="text-[9px] text-slate-400 mt-1">Multi-tenant student ledger aggregation</p>
              </div>

              <div className="bg-slate-900/20 border border-slate-900 p-5 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Actual Collections</span>
                <div className="text-xl font-black text-emerald-400 font-mono mt-1">${totalCollected.toLocaleString()}</div>
                <p className="text-[9px] text-emerald-500/80 font-bold mt-1">SGM accounts receipt total</p>
              </div>

              <div className="bg-slate-900/20 border border-slate-900 p-5 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Outstanding Balance</span>
                <div className="text-xl font-black text-rose-400 font-mono mt-1">${totalOutstanding.toLocaleString()}</div>
                <p className="text-[9px] text-rose-500/80 font-bold mt-1">Schedules in arrears</p>
              </div>

              <div className="bg-slate-900/20 border border-slate-900 p-5 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Fee Collection Rate</span>
                <div className="text-xl font-black text-indigo-400 font-mono mt-1">{collectionRate.toFixed(1)}%</div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
                  <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${collectionRate}%` }} />
                </div>
              </div>
            </div>

            {/* 2. Charts panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Billed vs Collected by Class BarChart */}
              <div className="lg:col-span-2 bg-slate-900/20 border border-slate-900 p-6 rounded-3xl space-y-4">
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">Class-Wise Fee Comparison</h3>
                  <p className="text-[10px] text-slate-500">Breakdown of billed fee quotas against actual collected offline</p>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={classStats} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '11px' }} />
                      <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                      <Bar dataKey="billed" name="Billed Amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="collected" name="Collected Amount" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* PieChart Category breakdown */}
              <div className="bg-slate-900/20 border border-slate-900 p-6 rounded-3xl space-y-4 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">Particular Fee Allocation</h3>
                  <p className="text-[10px] text-slate-500">Distribution of school charges by system category</p>
                </div>

                {categoryChartData.length > 0 ? (
                  <div className="space-y-4 flex-1 flex flex-col justify-center">
                    <div className="h-36 w-full flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={35}
                            outerRadius={55}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {categoryChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '10px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {categoryChartData.map(entry => (
                        <div key={entry.name} className="flex justify-between items-center text-[10px]">
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full inline-block shrink-0" style={{ backgroundColor: entry.color }} />
                            <span className="text-slate-400 font-medium truncate max-w-[120px]">{entry.name}</span>
                          </div>
                          <span className="font-extrabold text-slate-200 font-mono">${entry.value.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-500 text-xs italic">
                    No categories data to represent
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== T6: HISTORY LOGS ==================== */}
        {activeSubTab === 'history' && (
          <div className="bg-slate-900/20 border border-slate-900 rounded-3xl overflow-hidden">
            <div className="p-4 border-b border-slate-900 flex justify-between items-center bg-slate-950/20">
              <span className="text-xs font-bold text-slate-400">Complete Historical Audit Logs of Fee Alterations</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Compliance Logging Service</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-900 text-[10px] uppercase tracking-wider text-slate-500 bg-slate-950/20">
                    <th className="py-4 px-6 font-bold">Particular Item Name</th>
                    <th className="py-4 px-4 font-bold">Old Billed Charge</th>
                    <th className="py-4 px-4 font-bold">New Altered Charge</th>
                    <th className="py-4 px-4 font-bold">Difference Status</th>
                    <th className="py-4 px-4 font-bold">Edited Authorized Officer</th>
                    <th className="py-4 px-6 font-bold">Date & Time Saved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60 font-mono text-[11px]">
                  {history.map(log => {
                    const diff = (log.newAmount || 0) - (log.oldAmount || 0);
                    return (
                      <tr key={log.id} className="hover:bg-slate-900/10">
                        <td className="py-4 px-6 text-slate-200 font-bold font-sans">{log.itemName}</td>
                        <td className="py-4 px-4 text-slate-400">${log.oldAmount?.toFixed(2)}</td>
                        <td className="py-4 px-4 text-white font-extrabold">${log.newAmount?.toFixed(2)}</td>
                        <td className="py-4 px-4">
                          {diff > 0 ? (
                            <span className="text-emerald-400 font-bold">+${diff.toFixed(2)}</span>
                          ) : diff < 0 ? (
                            <span className="text-rose-400 font-bold">-${Math.abs(diff).toFixed(2)}</span>
                          ) : (
                            <span className="text-slate-500">Unchanged</span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-slate-300 font-sans font-medium">{log.editedBy}</td>
                        <td className="py-4 px-6 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                      </tr>
                    );
                  })}

                  {history.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500 italic font-sans text-xs">No edit logs registered yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ======================================= */}
      {/* DIALOG 1: CATEGORY CREATION MODAL */}
      {/* ======================================= */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => setShowCategoryModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-black text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" />
              <span>{categoryForm.id ? 'Modify Category' : 'Register Custom Category'}</span>
            </h3>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category Title Name</label>
                <input
                  type="text"
                  required
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  placeholder="e.g. Science Lab Fee, Smart Class"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  rows={3}
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  placeholder="Explain billing reasons or coverage details"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-slate-400 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/10"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* DIALOG 2: STRUCTURE CREATION MODAL */}
      {/* ======================================= */}
      {showStructureModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl p-6 shadow-2xl relative my-auto">
            <button
              onClick={() => setShowStructureModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-black text-white uppercase tracking-wider mb-2 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              <span>{structureForm.id ? 'Modify Fee Structure' : 'Define New Fee Structure Matrix'}</span>
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">
              Structures allow schools to bundle several categories with custom pricing per Class and Session.
            </p>

            <form onSubmit={handleSaveStructure} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Structure Identifier Name</label>
                  <input
                    type="text"
                    required
                    value={structureForm.name}
                    onChange={(e) => setStructureForm({ ...structureForm, name: e.target.value })}
                    placeholder="e.g. Grade 10 Standard Annual Setup"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Academic Session Period</label>
                  <select
                    value={structureForm.academicSession}
                    onChange={(e) => setStructureForm({ ...structureForm, academicSession: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="2026-2027">2026-2027</option>
                    <option value="2027-2028">2027-2028</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Target Student Class</label>
                  <select
                    value={structureForm.gradeClass}
                    onChange={(e) => setStructureForm({ ...structureForm, gradeClass: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="Grade 9-A">Grade 9-A</option>
                    <option value="Grade 10-A">Grade 10-A</option>
                    <option value="Grade 11-B">Grade 11-B</option>
                    <option value="Grade 12-A">Grade 12-A</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Section (Optional)</label>
                  <input
                    type="text"
                    value={structureForm.section}
                    onChange={(e) => setStructureForm({ ...structureForm, section: e.target.value })}
                    placeholder="e.g. A, B, Regular"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              {/* Items breaking section */}
              <div className="border-t border-slate-800/80 pt-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Fee Bundled Items Grid</span>
                  <button
                    type="button"
                    onClick={() => {
                      setStructureForm({
                        ...structureForm,
                        items: [
                          ...structureForm.items,
                          { feeCategoryId: categories[0]?.id || '', amount: '1000', schedule: 'monthly', dueDate: '' }
                        ]
                      });
                    }}
                    className="px-2.5 py-1 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-lg text-[10px] font-bold text-emerald-400 cursor-pointer"
                  >
                    + Add Item Row
                  </button>
                </div>

                <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                  {structureForm.items.map((item, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row items-center gap-3 bg-slate-950/40 p-3 rounded-xl border border-slate-850">
                      
                      {/* Select Category */}
                      <div className="flex-1 w-full">
                        <label className="block text-[9px] text-slate-500 font-bold mb-0.5">Category Particular</label>
                        <select
                          value={item.feeCategoryId}
                          onChange={(e) => {
                            const updated = [...structureForm.items];
                            updated[idx].feeCategoryId = e.target.value;
                            setStructureForm({ ...structureForm, items: updated });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-300 focus:outline-none"
                        >
                          {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Set Pricing Amount */}
                      <div className="w-full sm:w-24">
                        <label className="block text-[9px] text-slate-500 font-bold mb-0.5">Price ($)</label>
                        <input
                          type="number"
                          required
                          value={item.amount}
                          onChange={(e) => {
                            const updated = [...structureForm.items];
                            updated[idx].amount = e.target.value;
                            setStructureForm({ ...structureForm, items: updated });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none font-mono"
                        />
                      </div>

                      {/* Select Frequency Schedule */}
                      <div className="w-full sm:w-32">
                        <label className="block text-[9px] text-slate-500 font-bold mb-0.5">Schedule Cycle</label>
                        <select
                          value={item.schedule}
                          onChange={(e) => {
                            const updated = [...structureForm.items];
                            updated[idx].schedule = e.target.value;
                            setStructureForm({ ...structureForm, items: updated });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-300 focus:outline-none"
                        >
                          <option value="monthly">Monthly Cycle</option>
                          <option value="quarterly">Quarterly Cycle</option>
                          <option value="yearly">Yearly Cycle</option>
                          <option value="one-time">One-Time Fee</option>
                        </select>
                      </div>

                      {/* Due Date */}
                      <div className="w-full sm:w-36">
                        <label className="block text-[9px] text-slate-500 font-bold mb-0.5">Due Date (Optional)</label>
                        <input
                          type="date"
                          value={item.dueDate}
                          onChange={(e) => {
                            const updated = [...structureForm.items];
                            updated[idx].dueDate = e.target.value;
                            setStructureForm({ ...structureForm, items: updated });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none font-medium"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const updated = structureForm.items.filter((_, i) => i !== idx);
                          setStructureForm({ ...structureForm, items: updated });
                        }}
                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg self-end"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  ))}
                </div>
              </div>

              {/* Cascade Checkbox for Edits only */}
              {structureForm.id && (
                <div className="flex items-center gap-2 p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl">
                  <input
                    type="checkbox"
                    id="cascade-cb"
                    checked={updateExistingInvoices}
                    onChange={(e) => setUpdateExistingInvoices(e.target.checked)}
                    className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="cascade-cb" className="text-[11px] text-slate-300 font-medium cursor-pointer select-none">
                    Cascade updates immediately to active, outstanding unpaid <span className="font-bold text-indigo-400">pending student invoices</span> for this structure.
                  </label>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowStructureModal(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-slate-400 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/10"
                >
                  Save Structure Setup
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* DIALOG 3: STUDENT FEE ASSIGNMENT MODAL */}
      {/* ======================================= */}
      {showAssignmentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAssignmentModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-black text-white uppercase tracking-wider mb-2 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              <span>Assign Fee Matrix Setup</span>
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">
              Choose a template structure to auto-generate corresponding unpaid schedules with customized scholarship/sibling discounts.
            </p>

            <form onSubmit={handleSaveAssignment} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Target Type</label>
                  <select
                    value={assignmentForm.targetType}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, targetType: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="individual">Individual Student</option>
                    <option value="class">Entire Class / Section</option>
                  </select>
                </div>

                <div>
                  {assignmentForm.targetType === 'individual' ? (
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Student</label>
                      <select
                        required
                        value={assignmentForm.studentId}
                        onChange={(e) => setAssignmentForm({ ...assignmentForm, studentId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                      >
                        <option value="">-- Choose Payer --</option>
                        {students.map(s => (
                          <option key={s.id} value={s.id}>{s.name} ({s.gradeClass})</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Class</label>
                      <select
                        value={assignmentForm.gradeClass}
                        onChange={(e) => setAssignmentForm({ ...assignmentForm, gradeClass: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                      >
                        <option value="Grade 9-A">Grade 9-A</option>
                        <option value="Grade 10-A">Grade 10-A</option>
                        <option value="Grade 11-B">Grade 11-B</option>
                        <option value="Grade 12-A">Grade 12-A</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Fee Structure Template</label>
                <select
                  required
                  value={assignmentForm.feeStructureId}
                  onChange={(e) => setAssignmentForm({ ...assignmentForm, feeStructureId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none font-bold text-indigo-400"
                >
                  <option value="">-- Select template --</option>
                  {structures.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.academicSession})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-850 pt-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Discount category</label>
                  <select
                    value={assignmentForm.discountType}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, discountType: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="none">No Discount</option>
                    <option value="percentage">Percentage Off (%)</option>
                    <option value="fixed">Fixed Deduction ($)</option>
                    <option value="scholarship">Scholarship Waiver (%)</option>
                    <option value="sibling">Sibling Concession ($)</option>
                  </select>
                </div>

                {assignmentForm.discountType !== 'none' && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      {assignmentForm.discountType === 'percentage' || assignmentForm.discountType === 'scholarship' ? 'Value (%)' : 'Amount ($)'}
                    </label>
                    <input
                      type="number"
                      required
                      value={assignmentForm.discountValue}
                      onChange={(e) => setAssignmentForm({ ...assignmentForm, discountValue: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none font-mono"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignmentModal(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-slate-400 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/10"
                >
                  Assign Structure & Bill Accounts
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* PRINT SLIP PORTAL */}
      {/* ======================================= */}
      {selectedInvoiceForSlip && (
        <PrintableFeeSlipModal
          invoice={selectedInvoiceForSlip}
          onClose={() => setSelectedInvoiceForSlip(null)}
        />
      )}

    </div>
  );
}
