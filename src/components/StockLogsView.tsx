import React, { useState } from 'react';
import { StockLog } from '../types';
import { History, Search, ArrowDownRight, ArrowUpRight, Filter } from 'lucide-react';

interface StockLogsViewProps {
  logs: StockLog[];
  total: number;
  loading: boolean;
  onRefresh: () => void;
  onSearchChange: (query: string) => void;
  onMovementTypeFilterChange: (type: string) => void;
}

export const StockLogsView: React.FC<StockLogsViewProps> = ({
  logs,
  total,
  loading,
  onRefresh,
  onSearchChange,
  onMovementTypeFilterChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearchChange(e.target.value);
  };

  const handleTypeChange = (tp: string) => {
    setSelectedType(tp);
    onMovementTypeFilterChange(tp);
  };

  return (
    <div className="space-y-6 text-[#0F172A]">
      {/* Header */}
      <div>
        <h1 className="font-extrabold text-[#000000] text-2xl tracking-tight">Stock Movement Audit Logs</h1>
        <p className="text-xs font-bold text-[#000000] mt-1">
          Complete, immutable inventory audit trail tracking all IN/OUT movements, sales dispatches, & restocks
        </p>
      </div>

      {/* Toolbar */}
      <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-300 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search product SKU, name, reason..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-400 rounded-xl text-xs text-[#0F172A] placeholder-slate-500 font-medium focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20 focus:outline-none transition-all"
          />
        </div>

        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-300">
          {['All', 'IN', 'OUT'].map((tp) => (
            <button
              key={tp}
              onClick={() => handleTypeChange(tp)}
              className={`px-3.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedType === tp ? 'bg-[#0F5132] text-white shadow-xs font-bold' : 'text-[#334155] hover:text-[#0F172A]'
              }`}
            >
              {tp === 'All' ? 'All Movements' : tp === 'IN' ? 'Stock IN (+)' : 'Stock OUT (-)'}
            </button>
          ))}
        </div>
      </div>

      {/* Log Table */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-[#334155] text-xs font-medium">Loading inventory audit trail...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <History className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-[#0F172A]">No Stock Movements Logged</p>
            <p className="text-xs text-[#334155] font-semibold">Stock movements occur when sales challans are confirmed or manual adjustments are made.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-200/90 border-b border-slate-300 text-[11px] font-bold text-[#0F172A] uppercase tracking-wider">
                  <th className="py-3 px-4 min-w-[170px]">Timestamp</th>
                  <th className="py-3 px-4 min-w-[110px]">Movement</th>
                  <th className="py-3 px-4 min-w-[200px]">Product Name & SKU</th>
                  <th className="py-3 px-4 min-w-[110px]">Quantity</th>
                  <th className="py-3 px-4 min-w-[180px]">Audit Reason</th>
                  <th className="py-3 px-4 min-w-[130px] text-right">Logged By User</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors border-b border-slate-200">
                    <td className="py-3.5 px-4 font-mono text-[#1E293B] font-bold text-[11px]">
                      {new Date(log.timestamp).toLocaleString([], {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full font-bold text-[11px] border ${
                          log.movementType === 'IN'
                            ? 'bg-[#D1E7DD] text-[#0F5132] border-[#A3CFBB]'
                            : 'bg-[#F8D7DA] text-[#842029] border-[#F5C2C7]'
                        }`}
                      >
                        {log.movementType === 'IN' ? (
                          <ArrowDownRight className="w-3.5 h-3.5 text-[#0F5132]" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#842029]" />
                        )}
                        <span>{log.movementType}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#0F172A]">{log.productName}</div>
                      <div className="text-[10px] font-mono font-bold text-[#1E293B] mt-0.5">SKU: {log.sku}</div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-[#0F172A]">
                      {log.movementType === 'IN' ? '+' : '-'}
                      {log.quantityChanged} units
                    </td>

                    <td className="py-3.5 px-4 text-[#1E293B] font-semibold max-w-xs">{log.reason}</td>

                    <td className="py-3.5 px-4 text-right font-bold text-[#0F172A]">{log.createdByName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
