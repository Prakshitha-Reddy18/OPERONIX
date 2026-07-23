import React, { useState } from 'react';
import { api } from '../lib/api';
import {
  Code2,
  Download,
  Terminal,
  ShieldCheck,
  Server,
  Database,
  Layers,
  Key,
  CheckCircle2,
  Play,
  Copy,
  Check,
  Cpu,
  Globe,
} from 'lucide-react';

export const ApiDocsView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [testingEndpoint, setTestingEndpoint] = useState<string | null>(null);

  const handleDownloadPostman = async () => {
    try {
      const data = await api.getPostmanCollection();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Mini_ERP_Postman_Collection.json';
      a.click();
    } catch (err: any) {
      alert('Failed to download Postman Collection: ' + err.message);
    }
  };

  const handleRunApiTest = async (endpoint: string, method: string) => {
    setTestingEndpoint(endpoint);
    setApiResponse(null);
    try {
      let result;
      if (endpoint === '/api/customers') result = await api.getCustomers();
      else if (endpoint === '/api/products') result = await api.getProducts();
      else if (endpoint === '/api/challans') result = await api.getChallans();
      else if (endpoint === '/api/stock-logs') result = await api.getStockLogs();
      else if (endpoint === '/api/dashboard/stats') result = await api.getDashboardStats();
      else if (endpoint === '/api/auth/demo-users') result = await api.getDemoUsers();

      setApiResponse(JSON.stringify(result, null, 2));
    } catch (err: any) {
      setApiResponse(JSON.stringify({ error: err.message }, null, 2));
    } finally {
      setTestingEndpoint(null);
    }
  };

  const rolesMatrix = [
    {
      role: 'Admin',
      color: 'bg-purple-100 text-purple-800 border-purple-200',
      permissions: 'Full system access, manage users, create/edit customers, products, challans, stock overrides.',
    },
    {
      role: 'Sales',
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      permissions: 'Customer CRM (leads, follow-ups), generate draft/confirmed sales challans, view inventory.',
    },
    {
      role: 'Warehouse',
      color: 'bg-amber-100 text-amber-900 border-amber-200',
      permissions: 'Manage products, perform manual stock adjustments (IN/OUT), audit stock movement logs, dispatch challans.',
    },
    {
      role: 'Accounts',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      permissions: 'View sales challans, export PDF invoices/delivery notes, view customer billing details & total revenue.',
    },
  ];

  const apiEndpoints = [
    { method: 'POST', path: '/api/auth/login', desc: 'JWT token authentication & quick role login' },
    { method: 'GET', path: '/api/customers', desc: 'List customers with search, status & type filter' },
    { method: 'POST', path: '/api/customers', desc: 'Create new wholesale customer profile' },
    { method: 'POST', path: '/api/customers/:id/followups', desc: 'Add CRM follow-up note & target date' },
    { method: 'GET', path: '/api/products', desc: 'List product SKUs with low stock alert filter' },
    { method: 'POST', path: '/api/products/:id/stock', desc: 'Manual stock adjustment (IN/OUT audit log)' },
    { method: 'GET', path: '/api/challans', desc: 'List sales challans with status filtering' },
    { method: 'POST', path: '/api/challans', desc: 'Generate sales challan (Validates stock non-negative constraint!)' },
    { method: 'PATCH', path: '/api/challans/:id/status', desc: 'Confirm or cancel challan & update stock' },
    { method: 'GET', path: '/api/stock-logs', desc: 'Get full inventory audit trail stream' },
  ];

  return (
    <div className="space-y-8 max-w-5xl text-slate-900">
      {/* Top Banner */}
      <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Code2 className="w-5 h-5 text-emerald-800" />
            <h1 className="text-xl font-extrabold text-slate-900">Architecture & API Documentation</h1>
          </div>
          <p className="text-xs text-slate-600 font-medium">
            Case Study Submission Docs: REST API specs, Role permissions matrix, & Postman Collection
          </p>
        </div>

        <button
          onClick={handleDownloadPostman}
          className="flex items-center justify-center space-x-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Postman Collection (.json)</span>
        </button>
      </div>

      {/* Role & Permissions Matrix */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-800" />
          <h2 className="text-lg font-black text-slate-900">1. Role-Based Access Control (RBAC) Matrix</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rolesMatrix.map((r) => (
            <div key={r.role} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${r.color}`}>{r.role} Role</span>
                <span className="text-[10px] text-slate-500 font-mono font-bold">Password: password123</span>
              </div>
              <p className="text-xs text-slate-800 font-medium leading-relaxed">{r.permissions}</p>
            </div>
          ))}
        </div>
      </div>

      {/* REST API Endpoints Interactive Catalog */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Server className="w-5 h-5 text-emerald-800" />
            <h2 className="text-lg font-black text-slate-900">2. REST API Endpoints & Live Tester</h2>
          </div>
          <span className="text-xs font-extrabold text-amber-800">JWT Authenticated (Bearer)</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Endpoints List */}
          <div className="space-y-2">
            {apiEndpoints.map((ep, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded ${
                        ep.method === 'GET'
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : ep.method === 'POST'
                          ? 'bg-emerald-800 text-white'
                          : ep.method === 'PATCH'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-slate-200 text-slate-900'
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-900">{ep.path}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium">{ep.desc}</p>
                </div>

                {ep.method === 'GET' && (
                  <button
                    onClick={() => handleRunApiTest(ep.path, ep.method)}
                    disabled={testingEndpoint === ep.path}
                    className="flex items-center space-x-1 px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-[10px] font-bold transition-all shadow-2xs cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>Test</span>
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Response Console */}
          <div className="bg-slate-900 text-emerald-400 p-4 rounded-2xl font-mono text-xs overflow-hidden flex flex-col h-[420px] border border-slate-800 shadow-inner">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-slate-400 text-[11px] font-bold">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>API Execution Output Console</span>
              </div>
              <span className="text-emerald-400">Status: 200 OK</span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 pt-3">
              {testingEndpoint ? (
                <div className="text-amber-400 font-bold animate-pulse">Executing GET {testingEndpoint}...</div>
              ) : apiResponse ? (
                <pre className="whitespace-pre-wrap text-[11px] leading-relaxed font-semibold">{apiResponse}</pre>
              ) : (
                <div className="text-slate-500 text-center py-20 space-y-2 font-medium">
                  <Play className="w-8 h-8 text-slate-600 mx-auto" />
                  <p>Click "Test" next to any GET endpoint to execute live query.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Deployment & Architecture Notes */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-emerald-800" />
          <h2 className="text-lg font-black text-slate-900">3. System Architecture & Tech Specs</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center space-x-2 font-bold text-slate-900">
              <Server className="w-4 h-4 text-emerald-800" />
              <span>Full-Stack Express + Vite</span>
            </div>
            <p className="text-slate-600 font-medium leading-relaxed">
              Express REST server compiled via esbuild into CommonJS (`dist/server.cjs`) listening on port 3000.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center space-x-2 font-bold text-slate-900">
              <Database className="w-4 h-4 text-emerald-800" />
              <span>In-Memory Data Store</span>
            </div>
            <p className="text-slate-600 font-medium leading-relaxed">
              Pre-seeded with realistic wholesale customers, inventory SKUs, stock logs, and sales challans.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center space-x-2 font-bold text-slate-900">
              <Globe className="w-4 h-4 text-emerald-800" />
              <span>Docker & Cloud Run Ready</span>
            </div>
            <p className="text-slate-600 font-medium leading-relaxed">
              Containerized web app running behind reverse proxy with JWT token security.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
