import React, { useState } from 'react';
import { Product, User } from '../types';
import {
  Package,
  Search,
  Plus,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Edit2,
  Sliders,
  X,
  AlertCircle,
  Warehouse,
  Boxes,
  CheckCircle2,
} from 'lucide-react';

interface ProductsViewProps {
  products: Product[];
  total: number;
  lowStockCount: number;
  loading: boolean;
  currentUser: User | null;
  onRefresh: () => void;
  onSearchChange: (query: string) => void;
  onCategoryFilterChange: (category: string) => void;
  onLowStockToggle: (lowStock: boolean) => void;
  onCreateProduct: (productData: Partial<Product>) => Promise<void>;
  onUpdateProduct: (id: string, productData: Partial<Product>) => Promise<void>;
  onAdjustStock: (id: string, quantity: number, type: 'IN' | 'OUT', reason: string) => Promise<void>;
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
  initialLowStockFilter?: boolean;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  total,
  lowStockCount,
  loading,
  currentUser,
  onRefresh,
  onSearchChange,
  onCategoryFilterChange,
  onLowStockToggle,
  onCreateProduct,
  onUpdateProduct,
  onAdjustStock,
  isCreateModalOpen,
  setIsCreateModalOpen,
  initialLowStockFilter = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(initialLowStockFilter);

  // Modal States
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [stockAdjustProduct, setStockAdjustProduct] = useState<Product | null>(null);

  // Forms State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    sku: '',
    category: 'Power Tools',
    unitPrice: 1000,
    currentStock: 10,
    minStockAlert: 5,
    location: 'Warehouse A',
    description: '',
  });

  // Stock Adjust Form State
  const [adjustType, setAdjustType] = useState<'IN' | 'OUT'>('IN');
  const [adjustQty, setAdjustQty] = useState<number>(10);
  const [adjustReason, setAdjustReason] = useState<string>('Stock Purchase Order Intake');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const canEdit = currentUser?.role === 'Warehouse' || currentUser?.role === 'Admin';

  const categories = ['All', 'Power Tools', 'Safety Equipment', 'Electronics', 'Hand Tools', 'Lighting', 'Automotive'];

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearchChange(e.target.value);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    onCategoryFilterChange(cat);
  };

  const handleLowStockFilterToggle = () => {
    const nextVal = !filterLowStockOnly;
    setFilterLowStockOnly(nextVal);
    onLowStockToggle(nextVal);
  };

  const openCreateModal = () => {
    setFormData({
      name: '',
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      category: 'Power Tools',
      unitPrice: 1500,
      currentStock: 25,
      minStockAlert: 10,
      location: 'Warehouse A - Rack 01',
      description: '',
    });
    setFormError('');
    setIsCreateModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      sku: prod.sku,
      category: prod.category,
      unitPrice: prod.unitPrice,
      currentStock: prod.currentStock,
      minStockAlert: prod.minStockAlert,
      location: prod.location,
      description: prod.description || '',
    });
    setFormError('');
  };

  const openStockAdjustModal = (prod: Product) => {
    setStockAdjustProduct(prod);
    setAdjustType('IN');
    setAdjustQty(10);
    setAdjustReason('Stock Restock Intake');
    setFormError('');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      if (editingProduct) {
        await onUpdateProduct(editingProduct.id, formData);
        setEditingProduct(null);
      } else {
        await onCreateProduct(formData);
        setIsCreateModalOpen(false);
      }
    } catch (err: any) {
      setFormError(err.message || 'Failed to save product');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveStockAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockAdjustProduct) return;
    setFormError('');
    setIsSubmitting(true);

    try {
      await onAdjustStock(stockAdjustProduct.id, adjustQty, adjustType, adjustReason);
      setStockAdjustProduct(null);
    } catch (err: any) {
      setFormError(err.message || 'Stock adjustment failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-[#000000] text-2xl tracking-tight">Product & Stock Catalog</h1>
          <p className="text-xs font-bold text-[#000000] mt-1">Track stock levels, minimum re-order alerts, SKU catalog & location</p>
        </div>

        {canEdit && (
          <button
            onClick={openCreateModal}
            className="flex items-center justify-center space-x-2 font-extrabold text-white bg-[#0F5132] px-4 py-2 rounded-lg shadow-md text-xs transition-all cursor-pointer tracking-wide"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add New Product</span>
          </button>
        )}
      </div>

      {/* Filter & Toolbar */}
      <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-300 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search SKU code, name, location..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-400 rounded-xl text-xs text-[#0F172A] placeholder-slate-500 font-medium focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20 focus:outline-none transition-all"
          />
        </div>

        {/* Category & Low Stock Filter Toggle */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Low Stock Toggle Button */}
          <button
            onClick={handleLowStockFilterToggle}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              filterLowStockOnly
                ? 'bg-[#664D03] text-white border-[#664D03] shadow-xs'
                : 'bg-[#FFF3CD] text-[#664D03] border-[#FFE69C] hover:bg-[#FFE69C]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock Filter ({lowStockCount})</span>
          </button>

          {/* Category Selector */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-300 overflow-x-auto max-w-full">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat ? 'bg-[#0F5132] text-white shadow-xs' : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-[#334155] text-xs font-medium">Loading inventory catalog...</div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Package className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-extrabold text-[#0F172A]">No Product SKUs Found</p>
            <p className="text-xs text-[#334155] font-medium">Clear your filters or create a new inventory item.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/90 border-b border-slate-300 text-[11px] font-extrabold text-[#0F172A] uppercase tracking-wider">
                  <th className="py-3 px-4">Product Name & SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Unit Price</th>
                  <th className="py-3 px-4">Stock Level</th>
                  <th className="py-3 px-4">Warehouse Location</th>
                  <th className="py-3 px-4 text-right">Stock Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {products.map((prod) => {
                  const isLow = prod.currentStock <= prod.minStockAlert;
                  return (
                    <tr
                      key={prod.id}
                      className={`hover:bg-slate-50 transition-colors ${isLow ? 'bg-[#FFF3CD]/40' : ''}`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                              isLow ? 'bg-[#FFF3CD] text-[#664D03] border border-[#FFE69C]' : 'bg-[#D1E7DD] text-[#0F5132] border border-[#A3CFBB]'
                            }`}
                          >
                            <Package className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-extrabold text-[#0F172A]">{prod.name}</div>
                            <div className="text-[11px] font-mono font-bold text-[#334155] mt-0.5">
                              SKU: {prod.sku}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-[#0F172A] px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-300 text-[11px]">
                          {prod.category}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-black text-[#0F172A]">
                        ₹{prod.unitPrice.toLocaleString('en-IN')}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span
                              className={`font-bold text-xs ${
                                isLow ? 'text-[#664D03] font-black' : 'text-[#0F172A]'
                              }`}
                            >
                              {prod.currentStock} units
                            </span>

                            {isLow && (
                              <span className="flex items-center space-x-1 px-2 py-0.5 rounded-md bg-[#FFF3CD] text-[#664D03] text-[10px] font-black border border-[#FFE69C]">
                                <AlertTriangle className="w-3 h-3 text-[#664D03]" />
                                <span>Min {prod.minStockAlert} Alert</span>
                              </span>
                            )}
                          </div>

                          {/* Progress bar */}
                          <div className="w-32 h-1.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isLow ? 'bg-[#664D03]' : 'bg-[#0F5132]'
                              }`}
                              style={{
                                width: `${Math.min(100, Math.max(10, (prod.currentStock / (prod.minStockAlert * 3)) * 100))}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-[#0F172A]">
                        <div className="flex items-center space-x-1.5">
                          <Warehouse className="w-3.5 h-3.5 text-[#0F5132]" />
                          <span>{prod.location}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right space-x-2">
                        {canEdit && (
                          <button
                            onClick={() => openStockAdjustModal(prod)}
                            className="px-3 py-1 bg-[#0F5132] hover:bg-[#0B3D26] text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
                          >
                            Adjust Stock
                          </button>
                        )}

                        {canEdit && (
                          <button
                            onClick={() => openEditModal(prod)}
                            className="p-1.5 hover:bg-slate-200 text-[#334155] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer inline-block"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {(isCreateModalOpen || editingProduct) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 text-slate-900 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {editingProduct ? 'Edit Product Item' : 'Add New Inventory SKU'}
                </h3>
                <p className="text-xs text-slate-600 font-medium">Specify SKU code, category, unit price & min stock alert</p>
              </div>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setEditingProduct(null);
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

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-900">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="E.g. Heavy Duty Cordless Drill 20V"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 font-medium focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">SKU Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku || ''}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                    placeholder="PWR-DRL-01"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 placeholder-slate-400 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none uppercase"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Category *</label>
                  <select
                    value={formData.category || 'Power Tools'}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                  >
                    {categories
                      .filter((c) => c !== 'All')
                      .map((c) => (
                        <option key={c} value={c} className="bg-white text-slate-900">
                          {c}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Unit Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.unitPrice || ''}
                    onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Current Stock *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    disabled={!!editingProduct} // Use manual stock adjust for existing product
                    value={formData.currentStock ?? ''}
                    onChange={(e) => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none disabled:opacity-50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900">Min Alert Qty *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.minStockAlert || 5}
                    onChange={(e) => setFormData({ ...formData, minStockAlert: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-900">Warehouse Location / Shelf *</label>
                <input
                  type="text"
                  required
                  value={formData.location || ''}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="E.g. Warehouse A - Rack 04B"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-900">Product Description</label>
                <textarea
                  rows={2}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Specs, warranty, or notes..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {isSubmitting ? 'Saving...' : editingProduct ? 'Update Product' : 'Save Product SKU'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANUAL STOCK ADJUSTMENT MODAL */}
      {stockAdjustProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[10px] uppercase font-extrabold text-amber-800 tracking-wider">
                  Inventory Audit Action
                </span>
                <h3 className="text-lg font-black text-slate-900">Adjust Stock Level</h3>
                <p className="text-xs text-slate-600 font-medium">
                  {stockAdjustProduct.name} ({stockAdjustProduct.sku})
                </p>
              </div>
              <button
                onClick={() => setStockAdjustProduct(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">Current Stock Available:</span>
              <span className="text-sm font-black text-slate-900">{stockAdjustProduct.currentStock} units</span>
            </div>

            {formError && (
              <div className="p-3 bg-rose-100 border border-rose-300 text-rose-800 rounded-xl text-xs flex items-center space-x-2 font-bold">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveStockAdjust} className="space-y-4">
              {/* Type Switcher IN / OUT */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 border border-slate-200 rounded-xl">
                <button
                  type="button"
                  onClick={() => setAdjustType('IN')}
                  className={`flex items-center justify-center space-x-2 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    adjustType === 'IN' ? 'bg-emerald-800 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ArrowDownRight className="w-4 h-4" />
                  <span>Stock IN (+)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAdjustType('OUT')}
                  className={`flex items-center justify-center space-x-2 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    adjustType === 'OUT' ? 'bg-rose-700 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>Stock OUT (-)</span>
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-900">Quantity to Adjust *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-black text-slate-900 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-900">Audit Reason / PO Reference *</label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="E.g. Purchase order PO-202, damage write-off, count audit"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setStockAdjustProduct(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {isSubmitting ? 'Updating...' : 'Record Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
