import React, { useState } from 'react';
import { Challan, Customer, Product, User } from '../types';
import { generateChallanPDF } from '../lib/pdfGenerator';
import {
  FileText,
  Search,
  Plus,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  X,
  AlertCircle,
  Download,
  Trash2,
  Package,
  PlusCircle,
  ShieldAlert,
  Printer,
  ChevronRight,
  UserCheck,
} from 'lucide-react';

interface ChallansViewProps {
  challans: Challan[];
  total: number;
  customers: Customer[];
  products: Product[];
  loading: boolean;
  currentUser: User | null;
  onRefresh: () => void;
  onSearchChange: (query: string) => void;
  onStatusFilterChange: (status: string) => void;
  onCreateChallan: (data: {
    customerId: string;
    items: { productId: string; quantity: number }[];
    status?: 'Draft' | 'Confirmed';
    notes?: string;
  }) => Promise<void>;
  onUpdateChallanStatus: (id: string, status: 'Confirmed' | 'Cancelled') => Promise<void>;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
}

export const ChallansView: React.FC<ChallansViewProps> = ({
  challans,
  total,
  customers,
  products,
  loading,
  currentUser,
  onRefresh,
  onSearchChange,
  onStatusFilterChange,
  onCreateChallan,
  onUpdateChallanStatus,
  isCreateModalOpen,
  setIsCreateModalOpen,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Viewing & Creating state
  const [viewingChallan, setViewingChallan] = useState<Challan | null>(null);

  // New Challan Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [challanItems, setChallanItems] = useState<{ productId: string; quantity: number }[]>([]);
  const [challanNotes, setChallanNotes] = useState('');
  const [saveAsStatus, setSaveAsStatus] = useState<'Draft' | 'Confirmed'>('Confirmed');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const canCreate = currentUser?.role === 'Sales' || currentUser?.role === 'Admin';
  const canUpdateStatus = currentUser?.role === 'Sales' || currentUser?.role === 'Warehouse' || currentUser?.role === 'Admin';

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearchChange(e.target.value);
  };

  const handleStatusChange = (st: string) => {
    setSelectedStatus(st);
    onStatusFilterChange(st);
  };

  const openCreateModal = () => {
    setSelectedCustomerId(customers[0]?.id || '');
    if (products.length > 0) {
      setChallanItems([{ productId: products[0].id, quantity: 1 }]);
    } else {
      setChallanItems([]);
    }
    setChallanNotes('');
    setSaveAsStatus('Confirmed');
    setErrorMessage('');
    setIsCreateModalOpen(true);
  };

  const handleAddItem = () => {
    const unusedProduct = products.find((p) => !challanItems.some((ci) => ci.productId === p.id));
    const prodToAdd = unusedProduct || products[0];
    if (prodToAdd) {
      setChallanItems([...challanItems, { productId: prodToAdd.id, quantity: 1 }]);
    }
  };

  const handleRemoveItem = (index: number) => {
    setChallanItems(challanItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: 'productId' | 'quantity', value: any) => {
    const updated = [...challanItems];
    if (field === 'quantity') {
      updated[index].quantity = Math.max(1, parseInt(value) || 1);
    } else {
      updated[index].productId = value;
    }
    setChallanItems(updated);
  };

  // Calculate live total amount and line subtotals
  const calculateTotals = () => {
    let qtyTotal = 0;
    let amtTotal = 0;

    challanItems.forEach((item) => {
      const p = products.find((prod) => prod.id === item.productId);
      if (p) {
        qtyTotal += item.quantity;
        amtTotal += p.unitPrice * item.quantity;
      }
    });

    return { qtyTotal, amtTotal };
  };

  const handleSaveChallan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      setErrorMessage('Please select a customer for this sales challan.');
      return;
    }
    if (challanItems.length === 0) {
      setErrorMessage('Please add at least one product item to the challan.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await onCreateChallan({
        customerId: selectedCustomerId,
        items: challanItems,
        status: saveAsStatus,
        notes: challanNotes,
      });
      setIsCreateModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to generate Sales Challan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusUpdateAction = async (id: string, newStatus: 'Confirmed' | 'Cancelled') => {
    if (!confirm(`Are you sure you want to mark this challan as ${newStatus}?`)) return;

    try {
      await onUpdateChallanStatus(id, newStatus);
      if (viewingChallan && viewingChallan.id === id) {
        const updated = challans.find((c) => c.id === id);
        if (updated) setViewingChallan(updated);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update challan status');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-[#D1E7DD] text-[#0F5132] border-[#A3CFBB] font-bold';
      case 'Draft':
        return 'bg-[#FFF3CD] text-[#664D03] border-[#FFE69C] font-bold';
      case 'Cancelled':
        return 'bg-[#F8D7DA] text-[#842029] border-[#F5C2C7] font-bold';
      default:
        return 'bg-slate-100 text-[#0F172A] border-slate-300 font-bold';
    }
  };

  const { qtyTotal, amtTotal } = calculateTotals();

  return (
    <div className="space-y-6 text-[#0F172A]">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-[#000000] text-2xl tracking-tight">Sales Challan & Dispatch</h1>
          <p className="text-xs font-bold text-[#000000] mt-1">
            Generate dispatch challans, auto-deduct inventory, & export PDF invoices
          </p>
        </div>

        {canCreate && (
          <button
            onClick={openCreateModal}
            className="flex items-center justify-center space-x-2 font-extrabold text-white bg-[#0F5132] px-4 py-2 rounded-lg shadow-md text-xs transition-all cursor-pointer tracking-wide"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Generate Sales Challan</span>
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-300 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search Challan #, customer or business..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-400 rounded-xl text-xs text-[#0F172A] placeholder-slate-500 font-medium focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20 focus:outline-none transition-all"
          />
        </div>

        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-300">
          {['All', 'Confirmed', 'Draft', 'Cancelled'].map((st) => (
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
      </div>

      {/* Challans List */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-[#334155] text-xs font-medium">Loading sales challans...</div>
        ) : challans.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileText className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-extrabold text-[#0F172A]">No Sales Challans Found</p>
            <p className="text-xs text-[#334155] font-medium">Generate a new sales challan to start dispatching orders.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/90 border-b border-slate-300 text-[11px] font-extrabold text-[#0F172A] uppercase tracking-wider">
                  <th className="py-3 px-4">Challan Number</th>
                  <th className="py-3 px-4">Customer & Business</th>
                  <th className="py-3 px-4">Total Qty</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {challans.map((ch) => (
                  <tr key={ch.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="py-3.5 px-4 font-bold text-[#0F172A]">
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-[#0F5132]" />
                        <span>{ch.challanNumber}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-[#0F172A]">{ch.customerSnapshot.businessName}</div>
                      <div className="text-[11px] text-[#334155] font-medium">{ch.customerSnapshot.name}</div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-[#0F172A]">{ch.totalQuantity} items</td>

                    <td className="py-3.5 px-4 font-black text-[#0F172A]">
                      ₹{ch.totalAmount.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadge(
                          ch.status
                        )}`}
                      >
                        {ch.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-[#334155] font-medium">
                      {new Date(ch.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => setViewingChallan(ch)}
                        className="px-3 py-1 bg-[#0F5132] hover:bg-[#0B3D26] text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
                      >
                        Invoice / View
                      </button>

                      <button
                        onClick={() => generateChallanPDF(ch)}
                        className="p-1.5 hover:bg-slate-200 text-[#334155] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer inline-block"
                        title="Download PDF Invoice"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* VIEW CHALLAN / INVOICE MODAL */}
      {viewingChallan && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-6 text-slate-900 animate-in fade-in zoom-in-95 duration-150 my-8">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                  Official Delivery Challan
                </span>
                <h3 className="text-xl font-black text-slate-900">{viewingChallan.challanNumber}</h3>
                <p className="text-xs text-slate-600 font-medium">
                  Issued on {new Date(viewingChallan.createdAt).toLocaleDateString()} by {viewingChallan.createdByName}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => generateChallanPDF(viewingChallan)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>

                <button
                  onClick={() => setViewingChallan(null)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Status & Customer Info */}
            <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="space-y-1">
                <div className="text-[10px] uppercase font-bold text-slate-500">Customer / Billed To</div>
                <div className="text-sm font-extrabold text-slate-900">
                  {viewingChallan.customerSnapshot.businessName}
                </div>
                <div className="text-xs text-slate-800 font-medium">
                  {viewingChallan.customerSnapshot.name} ({viewingChallan.customerSnapshot.mobile})
                </div>
                <div className="text-xs text-slate-600 leading-tight">
                  {viewingChallan.customerSnapshot.address}
                </div>
                {viewingChallan.customerSnapshot.gstNumber && (
                  <div className="text-[11px] font-mono font-bold text-amber-800 mt-1">
                    GSTIN: {viewingChallan.customerSnapshot.gstNumber}
                  </div>
                )}
              </div>

              <div className="text-right space-y-2">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Challan Status</div>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(
                      viewingChallan.status
                    )}`}
                  >
                    {viewingChallan.status}
                  </span>
                </div>

                {canUpdateStatus && viewingChallan.status === 'Draft' && (
                  <button
                    onClick={() => handleStatusUpdateAction(viewingChallan.id, 'Confirmed')}
                    className="mt-2 w-full px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Confirm & Dispatch Stock
                  </button>
                )}

                {canUpdateStatus && viewingChallan.status === 'Confirmed' && (
                  <button
                    onClick={() => handleStatusUpdateAction(viewingChallan.id, 'Cancelled')}
                    className="mt-2 text-xs text-rose-700 hover:text-rose-900 underline font-bold cursor-pointer"
                  >
                    Cancel Order & Restore Stock
                  </button>
                )}
              </div>
            </div>

            {/* Items Table Snapshot */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Order Items Snapshot ({viewingChallan.items.length})
              </h4>
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 font-bold text-slate-800">
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3">SKU</th>
                      <th className="py-2.5 px-3 text-right">Price</th>
                      <th className="py-2.5 px-3 text-right">Qty</th>
                      <th className="py-2.5 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {viewingChallan.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{item.productName}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">{item.sku}</td>
                        <td className="py-2.5 px-3 text-right text-slate-900 font-semibold">₹{item.unitPrice.toLocaleString('en-IN')}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-900">{item.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-black text-slate-900">
                          ₹{item.subtotal.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-100 font-black text-slate-900 border-t border-slate-200">
                      <td colSpan={3} className="py-3 px-3 text-right text-xs uppercase tracking-wider">
                        Grand Total ({viewingChallan.totalQuantity} items):
                      </td>
                      <td colSpan={2} className="py-3 px-3 text-right text-base text-emerald-800">
                        ₹{viewingChallan.totalAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Notes */}
            {viewingChallan.notes && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 space-y-0.5">
                <span className="font-bold text-amber-800">Remarks / Notes:</span>
                <p>{viewingChallan.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GENERATE SALES CHALLAN MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 text-slate-900 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                  Automated Stock Dispatch Flow
                </span>
                <h3 className="text-xl font-black text-slate-900">Generate New Sales Challan</h3>
                <p className="text-xs text-slate-600 font-medium">Select customer, pick items, & verify stock availability</p>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Banner for Stock Insufficiency */}
            {errorMessage && (
              <div className="p-4 bg-rose-100 border border-rose-300 text-rose-800 rounded-2xl text-xs space-y-1 font-bold">
                <div className="flex items-center space-x-2 font-black">
                  <ShieldAlert className="w-4 h-4 text-rose-700 flex-shrink-0" />
                  <span>Validation Error</span>
                </div>
                <p className="leading-relaxed pl-6">{errorMessage}</p>
              </div>
            )}

            <form onSubmit={handleSaveChallan} className="space-y-4">
              {/* Select Customer */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-900">Select Wholesale Customer *</label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                >
                  <option value="" disabled className="bg-white text-slate-400">
                    -- Select Customer --
                  </option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white text-slate-900">
                      {c.businessName} ({c.name} - {c.mobile})
                    </option>
                  ))}
                </select>
              </div>

              {/* Items Table Pickers */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900">Order Items Line List *</label>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="flex items-center space-x-1 text-xs font-bold text-emerald-800 hover:text-emerald-900 cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {challanItems.map((item, idx) => {
                    const productObj = products.find((p) => p.id === item.productId);
                    const stockAvailable = productObj ? productObj.currentStock : 0;
                    const isStockShort = saveAsStatus === 'Confirmed' && item.quantity > stockAvailable;

                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-2xl border transition-all flex items-center gap-3 ${
                          isStockShort ? 'bg-rose-100 border-rose-300' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        {/* Product Dropdown */}
                        <div className="flex-1 space-y-1">
                          <select
                            value={item.productId}
                            onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                          >
                            {products.map((p) => (
                              <option key={p.id} value={p.id} className="bg-white text-slate-900">
                                {p.name} ({p.sku}) - ₹{p.unitPrice} | Avail: {p.currentStock}
                              </option>
                            ))}
                          </select>

                          {productObj && (
                            <div className="flex items-center space-x-2 text-[10px]">
                              <span
                                className={`font-bold ${
                                  stockAvailable < 5 ? 'text-amber-800 font-black' : 'text-emerald-800 font-bold'
                                }`}
                              >
                                Live Stock Available: {stockAvailable} units
                              </span>
                              <span>•</span>
                              <span className="text-slate-500 font-medium">Unit Price: ₹{productObj.unitPrice}</span>
                            </div>
                          )}
                        </div>

                        {/* Quantity input */}
                        <div className="w-24">
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-black text-center text-slate-900 focus:outline-none"
                          />
                          <div className="text-[10px] text-slate-500 text-center font-bold mt-0.5">Qty</div>
                        </div>

                        {/* Line Subtotal */}
                        <div className="w-24 text-right">
                          <div className="text-xs font-black text-slate-900">
                            ₹{(productObj ? productObj.unitPrice * item.quantity : 0).toLocaleString('en-IN')}
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium">Subtotal</div>
                        </div>

                        {/* Remove button */}
                        {challanItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-700 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Summary Bar */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500">Total Units to Dispatch</div>
                  <div className="text-sm font-black text-slate-900">{qtyTotal} Items</div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] uppercase font-extrabold text-amber-800">Total Payable</div>
                  <div className="text-lg font-black text-emerald-800">₹{amtTotal.toLocaleString('en-IN')}</div>
                </div>
              </div>

              {/* Status Radio Choice: Save as Confirmed vs Save as Draft */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-900">Creation Mode *</label>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    onClick={() => setSaveAsStatus('Confirmed')}
                    className={`p-3 rounded-xl border cursor-pointer flex items-center space-x-2.5 transition-all ${
                      saveAsStatus === 'Confirmed'
                        ? 'bg-emerald-50 border-emerald-700 text-emerald-900 font-extrabold'
                        : 'bg-slate-50 border-slate-300 text-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      checked={saveAsStatus === 'Confirmed'}
                      onChange={() => setSaveAsStatus('Confirmed')}
                      className="text-emerald-800 focus:ring-0"
                    />
                    <div>
                      <div className="text-xs">Save & Confirm Dispatch</div>
                      <div className="text-[10px] font-normal text-slate-500">Auto-reduces stock & generates logs</div>
                    </div>
                  </label>

                  <label
                    onClick={() => setSaveAsStatus('Draft')}
                    className={`p-3 rounded-xl border cursor-pointer flex items-center space-x-2.5 transition-all ${
                      saveAsStatus === 'Draft'
                        ? 'bg-amber-50 border-amber-600 text-amber-900 font-extrabold'
                        : 'bg-slate-50 border-slate-300 text-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      checked={saveAsStatus === 'Draft'}
                      onChange={() => setSaveAsStatus('Draft')}
                      className="text-amber-800 focus:ring-0"
                    />
                    <div>
                      <div className="text-xs">Save as Draft</div>
                      <div className="text-[10px] font-normal text-slate-500">Does not deduct stock yet</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-900">Dispatch Instructions / Notes</label>
                <input
                  type="text"
                  value={challanNotes}
                  onChange={(e) => setChallanNotes(e.target.value)}
                  placeholder="E.g. Delivery slot Monday 10 AM via BlueDart"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {isSubmitting ? 'Generating...' : `Create ${saveAsStatus} Challan`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
