# Operonix - Enterprise ERP & B2B Inventory Management System

**Operonix** is a full-stack, enterprise-grade Operations, Stock Guard & B2B Fulfillment Platform. It provides real-time inventory tracking, customer operations, automated sales challan generation with PDF export, stock audit logging, and role-based access control.

---

## 🚀 Key Features

- **Interactive Landing & Portal Authentication**
  - Smooth user onboarding flow: **Landing Page ➔ Sign In ➔ ERP Dashboard**.
  - Role-based login support for Administrators, Sales Managers, Warehouse Managers, and Accounts Managers.

- **Executive Dashboard & Real-Time Analytics**
  - High-visibility metric cards (Total Revenue, Active Customers, Total Items, Low Stock Warnings).
  - Quick-action shortcuts for fast record entry and workflow execution.
  - Highlighting critical low-stock alerts to prevent sales dispatch blockages.

- **Customer Operations & Directory**
  - Full CRUD operations for B2B client profiles.
  - Credit limit tracking, outstanding balance status, and contact management.

- **Product & Inventory Management (Stock Guard)**
  - Track product SKUs, categories, unit prices, available quantities, and reorder thresholds.
  - Low stock warning banners and threshold indicators (`4 Low` alerts).

- **Sales Challans & B2B Dispatch**
  - Generate, finalize, and dispatch sales delivery challans.
  - Automatic inventory updates upon challan status changes.
  - Native PDF generation for professional printing and downloading.

- **Stock Audit Logs**
  - Real-time audit trails recording stock adjustments, sales dispatches, and inventory re-orders.

- **REST API & API Documentation**
  - Built-in interactive API documentation page exploring system endpoints for external system integrations.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, Lucide Icons, jspdf / html2canvas (PDF generation).
- **Backend:** Node.js, Express, TypeScript, SQLite / In-Memory persistence.
- **Build & Runtime:** Vite, esbuild, tsx.

---

## 📂 Project Structure

```
├── backend/            # Express REST API server & database handlers
│   ├── server.ts       # Main server entrypoint
│   ├── db.ts           # Database schema & persistence
│   └── authMiddleware.ts # JWT/Auth middleware
├── frontend/           # Vite React Single Page Application
│   └── src/
│       ├── components/ # Modular UI components (Dashboard, Customers, Products, Challans, etc.)
│       ├── lib/        # API client & PDF generation utility
│       ├── App.tsx     # Main application layout & route state
│       └── main.tsx    # React entry point
├── metadata.json       # Platform metadata
└── package.json        # Dependencies & scripts
```

---

## ⚡ Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm or yarn

### Installation & Running

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Mode**
   ```bash
   npm run dev
   ```
   The development server will run on `http://localhost:3000`.

3. **Production Build**
   ```bash
   npm run build
   npm start
   ```

---

## 🔒 Security & Roles

- **Admin:** Full access to all modules, system configurations, and logs.
- **Sales Manager:** Access to customer records, sales challans, and product directory.
- **Warehouse Manager:** Direct control over product stock levels, stock audits, and dispatch validation.
- **Accounts Manager:** Customer credit oversight, billing details, and transaction history.

---

© 2026 Operonix Platform. All rights reserved.
