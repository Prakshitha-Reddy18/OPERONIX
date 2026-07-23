import React, { useState } from 'react';
import { Customer, CustomerStatus, CustomerType, User } from '../types';
import {
  Users,
  Search,
  Plus,
  Building2,
  Phone,
  Mail,
  Calendar,
  FileText,
  X,
  Edit2,
  Send,
  MapPin,
  AlertCircle,
} from 'lucide-react';

interface CustomersViewProps {
  customers: Customer[];
  total: number;
  loading: boolean;
  currentUser: User | null;
  onRefresh: () => void;
  onSearchChange: (query: string) => void;
  onStatusFilterChange: (status: string) => void;
  onTypeFilterChange: (type: string) => void;
  onCreateCustomer: (customerData: Partial<Customer>) => Promise<void>;
  onUpdateCustomer: (id: string, customerData: Partial<Customer>) => Promise<void>;
  onAddFollowUp: (id: string, note: string, followUpDate?: string) => Promise<void>;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  total,
  loading,
  currentUser,
  onSearchChange,
  onStatusFilterChange,
  onTypeFilterChange,
  onCreateCustomer,
  onUpdateCustomer,
  onAddFollowUp,
  isCreateModalOpen,
  setIsCreateModalOpen,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  // Drawer / Modals State
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Form States for New / Edit Customer
  const [formData, setFormData] = useState<Partial<Customer>>({
    name: '',
    mobile: '',
    email: '',
    businessName: '',
    gstNumber: '',
    customerType: 'Retail',
    address: '',
    status: 'Lead',
    followUpDate: '',
    notes: '',
  });

  // Follow-up Note Form
  const [newFollowUpNote, setNewFollowUpNote] = useState('');
  const [newFollowUpDate, setNewFollowUpDate] = useState('');
  const [isSubmittingFollowUp, setIsSubmittingFollowUp] = useState(false);
  const [isSubmittingCustomer, setIsSubmittingCustomer] = useState(false);
  const [formError, setFormError] = useState('');

  const canEdit = currentUser?.role === 'Sales' || currentUser?.role === 'Admin';

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearchChange(e.target.value);
  };

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status);
    onStatusFilterChange(status);
  };

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    onTypeFilterChange(type);
  };

  const openCreateModal = () => {
    setFormData({
      name: '',
      mobile: '',
      email: '',
      businessName: '',
      gstNumber: '',
      customerType: 'Retail',
      address: '',
      status: 'Lead',
      followUpDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      notes: '',
    });
    setFormError('');
    setIsCreateModalOpen(true);
  };

  const openEditModal = (cust: Customer) => {
    setEditingCustomer(cust);
    setFormData({
      name: cust.name,
      mobile: cust.mobile,
      email: cust.email,
      businessName: cust.businessName,
      gstNumber: cust.gstNumber || '',
      customerType: cust.customerType,
      address: cust.address,
      status: cust.status,
      followUpDate: cust.followUpDate || '',
      notes: cust.notes || '',
    });
    setFormError('');
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmittingCustomer(true);

    try {
      if (editingCustomer) {
        await onUpdateCustomer(editingCustomer.id, formData);
        setEditingCustomer(null);
      } else {
        await onCreateCustomer(formData);
        setIsCreateModalOpen(false);
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to save customer profile');
    } finally {
      setIsSubmittingCustomer(false);
    }
  };

  const handleSubmitFollowUpNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer || !newFollowUpNote.trim()) return;

    setIsSubmittingFollowUp(true);
    try {
      await onAddFollowUp(activeCustomer.id, newFollowUpNote.trim(), newFollowUpDate);
      setNewFollowUpNote('');
      setNewFollowUpDate('');
      const updated = customers.find((c) => c.id === activeCustomer.id);
      if (updated) setActiveCustomer(updated);
    } catch (err: any) {
      alert(err.message || 'Failed to add follow-up note');
    } finally {
      setIsSubmittingFollowUp(false);
    }
  };

  const getStatusBadge = (status: CustomerStatus) => {
    switch (status) {
      case 'Active':
        return 'bg-[#D1E7DD] text-[#0F5132] border-[#A3CFBB] font-bold';
      case 'Lead':
        return 'bg-[#FFF3CD] text-[#664D03] border-[#FFE69C] font-bold';
      case 'Inactive':
        return 'bg-slate-100 text-[#0F172A] border-slate-300 font-bold';
      default:
        return 'bg-slate-100 text-[#0F172A] border-slate-300 font-bold';
    }
  };

  return (
    <div className="space-y-6 text-[#0F172A]">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-[#000000] text-2xl tracking-tight">Customer Operations</h1>
          <p className="text-xs font-bold text-[#000000] mt-1">Manage wholesale buyer accounts, GST profiles, and sales interaction histories</p>
        </div>

        {canEdit && (
          <button
            onClick={openCreateModal}
            className="flex items-center justify-center space-x-2 font-extrabold text-white bg-[#0F5132] px-4 py-2 rounded-lg shadow-md text-xs transition-all cursor-pointer tracking-wide"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add New Customer</span>
          </button>
        )}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-300 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search bar */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search name, phone, business, GST..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-400 rounded-xl text-xs text-[#0F172A] placeholder-slate-500 font-medium focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20 focus:outline-none transition-all"
          />
        </div>

        {/* Status & Type Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-300">
            {['All', 'Active', 'Lead', 'Inactive'].map((st) => (
              <button
                key={st}
                onClick={() => handleStatusChange(st)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedStatus === st ? 'bg-[#0F5132] text-white shadow-xs' : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-300">
            {['All', 'Retail', 'Wholesale', 'Distributor'].map((tp) => (
              <button
                key={tp}
                onClick={() => handleTypeChange(tp)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedType === tp ? 'bg-[#0F5132] text-white shadow-xs' : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {tp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-[#334155] text-xs font-medium">Loading Customer Operations directory...</div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-extrabold text-[#0F172A]">No Customer Profiles Found</p>
            <p className="text-xs text-[#334155] font-medium">Try adjusting search query or add a new customer.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-200/90 border-b border-slate-300 text-[11px] font-bold text-[#0F172A] uppercase tracking-wider">
                  <th className="py-3 px-4 min-w-[220px]">Business & Contact</th>
                  <th className="py-3 px-4 min-w-[120px]">Type</th>
                  <th className="py-3 px-4 min-w-[150px]">GST Number</th>
                  <th className="py-3 px-4 min-w-[110px]">Status</th>
                  <th className="py-3 px-4 min-w-[140px]">Next Follow-Up</th>
                  <th className="py-3 px-4 min-w-[130px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {customers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-[#D1E7DD] border border-[#A3CFBB] text-[#0F5132] font-extrabold flex items-center justify-center flex-shrink-0">
                          {cust.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-extrabold text-[#0F172A] group-hover:text-[#0F5132] transition-colors">
                            {cust.businessName || cust.name}
                          </div>
                          <div className="text-[11px] text-[#1E293B] font-semibold flex items-center space-x-2 mt-0.5">
                            <span>{cust.name}</span>
                            <span>•</span>
                            <span>{cust.mobile}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-[#0F172A] px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-300 text-[11px]">
                        {cust.customerType}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-[11px] text-[#0F172A] font-semibold">
                      {cust.gstNumber || <span className="text-slate-400">N/A</span>}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadge(
                          cust.status
                        )}`}
                      >
                        {cust.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-[#0F172A] font-medium">
                      {cust.followUpDate ? (
                        <div className="flex items-center space-x-1.5 text-[#664D03] font-bold bg-[#FFF3CD] px-2 py-0.5 rounded-md w-fit border border-[#FFE69C] text-[11px]">
                          <Calendar className="w-3 h-3 text-[#664D03]" />
                          <span>{cust.followUpDate}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">None set</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => setActiveCustomer(cust)}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-[#0F172A] border border-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
                      >
                        Details
                      </button>

                      {canEdit && (
                        <button
                          onClick={() => openEditModal(cust)}
                          className="p-1.5 hover:bg-slate-200 text-[#334155] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer inline-block"
                          title="Edit Customer Profile"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CUSTOMER DETAIL & FOLLOW-UP DRAWER */}
      {activeCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex justify-end">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200 text-slate-900">
            {/* Drawer Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                  Customer Operations Profile
                </span>
                <h2 className="text-xl font-black text-slate-900">{activeCustomer.businessName || activeCustomer.name}</h2>
                <p className="text-xs text-slate-600 font-medium">{activeCustomer.name} ({activeCustomer.customerType})</p>
              </div>
              <button
                onClick={() => setActiveCustomer(null)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Info Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="flex items-center text-xs text-slate-600 font-bold">
                    <Phone className="w-3.5 h-3.5 mr-1.5 text-emerald-800" />
                    Mobile Number
                  </div>
                  <div className="text-xs font-extrabold text-slate-900">{activeCustomer.mobile}</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="flex items-center text-xs text-slate-600 font-bold">
                    <Mail className="w-3.5 h-3.5 mr-1.5 text-emerald-800" />
                    Email Address
                  </div>
                  <div className="text-xs font-extrabold text-slate-900 truncate">{activeCustomer.email}</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="flex items-center text-xs text-slate-600 font-bold">
                    <Building2 className="w-3.5 h-3.5 mr-1.5 text-emerald-800" />
                    GSTIN
                  </div>
                  <div className="text-xs font-mono font-bold text-slate-900">
                    {activeCustomer.gstNumber || 'Not provided'}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="flex items-center text-xs text-slate-600 font-bold">
                    <Calendar className="w-3.5 h-3.5 mr-1.5 text-amber-800" />
                    Status
                  </div>
                  <div className="text-xs font-bold">
                    <span className={`px-2 py-0.5 rounded-md border ${getStatusBadge(activeCustomer.status)}`}>
                      {activeCustomer.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Address & Notes */}
              <div className="space-y-3">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex items-center text-xs font-extrabold text-slate-900 mb-1">
                    <MapPin className="w-3.5 h-3.5 mr-1.5 text-emerald-800" />
                    Registered Office / Dispatch Address
                  </div>
                  <p className="text-xs text-slate-700 font-medium leading-relaxed">{activeCustomer.address}</p>
                </div>

                {activeCustomer.notes && (
                  <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="flex items-center text-xs font-bold text-emerald-900 mb-1">
                      <FileText className="w-3.5 h-3.5 mr-1.5 text-emerald-800" />
                      Account Notes
                    </div>
                    <p className="text-xs text-slate-900 font-medium">{activeCustomer.notes}</p>
                  </div>
                )}
              </div>

              {/* Add Follow-up Note Form */}
              {canEdit && (
                <form onSubmit={handleSubmitFollowUpNote} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                      Record Operations Follow-up Note
                    </h4>
                    <span className="text-[10px] text-slate-500 font-bold">By {currentUser?.name}</span>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="E.g. Spoke with procurement head. Agreed on dispatch schedule..."
                    value={newFollowUpNote}
                    onChange={(e) => setNewFollowUpNote(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-700"
                  />

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] text-slate-600 font-semibold">Next Target Date:</span>
                      <input
                        type="date"
                        value={newFollowUpDate}
                        onChange={(e) => setNewFollowUpDate(e.target.value)}
                        className="px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingFollowUp || !newFollowUpNote.trim()}
                      className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSubmittingFollowUp ? 'Saving...' : 'Add Note'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Follow-up Timeline */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Follow-up Timeline ({activeCustomer.followUps?.length || 0})
                </h4>

                {(!activeCustomer.followUps || activeCustomer.followUps.length === 0) ? (
                  <p className="text-xs text-slate-400 italic">No follow-up notes recorded yet.</p>
                ) : (
                  <div className="space-y-3 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-slate-200">
                    {activeCustomer.followUps.map((fup) => (
                      <div key={fup.id} className="relative pl-7 space-y-1">
                        <div className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-emerald-800 ring-4 ring-white" />
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-slate-900">{fup.createdByName}</span>
                            <span className="text-slate-500 font-medium">{new Date(fup.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-slate-800 font-medium leading-relaxed">{fup.note}</p>
                          {fup.followUpDate && (
                            <div className="text-[10px] text-amber-800 font-extrabold mt-1">
                              Target Date: {fup.followUpDate}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT CUSTOMER MODAL */}
      {(isCreateModalOpen || editingCustomer) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 text-slate-900 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {editingCustomer ? 'Edit Customer Profile' : 'Add New Customer Account'}
                </h3>
                <p className="text-xs text-slate-600 font-medium">Provide business details for billing & sales dispatches</p>
              </div>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setEditingCustomer(null);
                }}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-100 border border-rose-300 text-rose-800 rounded-xl text-xs flex items-center space-x-2 font-bold">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveCustomer} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="E.g. Malla Reddy"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Business Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.businessName || ''}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    placeholder="E.g. Malla Reddy Hardware"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Mobile Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.mobile || ''}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+91 98200 12345"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="contact@company.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Customer Type *</label>
                  <select
                    value={formData.customerType || 'Retail'}
                    onChange={(e) => setFormData({ ...formData, customerType: e.target.value as CustomerType })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:border-emerald-700"
                  >
                    <option value="Retail">Retail</option>
                    <option value="Wholesale">Wholesale</option>
                    <option value="Distributor">Distributor</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">GST Number</label>
                  <input
                    type="text"
                    value={formData.gstNumber || ''}
                    onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                    placeholder="27AAACM1234H1Z5"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 font-mono focus:border-emerald-700 uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Lead Status *</label>
                  <select
                    value={formData.status || 'Lead'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as CustomerStatus })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:border-emerald-700"
                  >
                    <option value="Lead">Lead</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Next Follow-Up Date</label>
                  <input
                    type="date"
                    value={formData.followUpDate || ''}
                    onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-900">Full Address *</label>
                <textarea
                  rows={2}
                  required
                  value={formData.address || ''}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street address, city, pin code..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:border-emerald-700"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setEditingCustomer(null);
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingCustomer}
                  className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {isSubmittingCustomer ? 'Saving...' : editingCustomer ? 'Update Profile' : 'Save Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
