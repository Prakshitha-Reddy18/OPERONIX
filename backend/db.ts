import { User, Customer, Product, Challan, StockLog } from '../frontend/src/types.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'mini-erp-secret-key-2026';

// Seed Users
export const USERS: User[] = [
  {
    id: 'usr_admin',
    name: 'Prakshitha Reddy',
    email: 'prakshithareddy@gmail.com',
    role: 'Admin',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr_sales',
    name: 'Rohit',
    email: 'rohit@gmail.com',
    role: 'Sales',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr_wh',
    name: 'Maneesha',
    email: 'maneesha@gmail.com',
    role: 'Warehouse',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr_acc',
    name: 'Arjun',
    email: 'arjun@gmail.com',
    role: 'Accounts',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  },
];

// Initial Customers
export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust_101',
    name: 'Malla Reddy',
    mobile: '+91 98200 12345',
    email: 'malla.reddy@mallareddy.in',
    businessName: 'Malla Reddy Hardware & Supply Co.',
    gstNumber: '27AAACM1234H1Z5',
    customerType: 'Wholesale',
    address: '142 Industrial Estate, Phase II, Mumbai, MH - 400093',
    status: 'Active',
    followUpDate: '2026-07-28',
    notes: 'Primary bulk buyer for industrial fasteners and safety gear. Requests 30-day payment terms.',
    followUps: [
      {
        id: 'fup_1',
        note: 'Discussed Q3 bulk order discount. Client interested in 200 units of heavy duty safety boots.',
        followUpDate: '2026-07-15',
        createdBy: 'usr_sales',
        createdByName: 'David Reynolds',
        createdAt: '2026-07-15T10:30:00Z',
      },
    ],
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-07-15T10:30:00Z',
  },
  {
    id: 'cust_102',
    name: 'Bunny',
    mobile: '+91 98765 43210',
    email: 'bunny@bunnyretail.com',
    businessName: 'Bunny Retail Outlet',
    gstNumber: '24BBCCP5678J1Z9',
    customerType: 'Retail',
    address: '88 Commercial Street, Ahmedabad, GJ - 380001',
    status: 'Active',
    followUpDate: '2026-07-25',
    notes: 'Regular weekly reorder customer for consumer electronics and tools.',
    followUps: [
      {
        id: 'fup_2',
        note: 'Confirmed receipt of Challan #SCH-2026-0002. Requested delivery on Monday morning.',
        followUpDate: '2026-07-18',
        createdBy: 'usr_sales',
        createdByName: 'David Reynolds',
        createdAt: '2026-07-18T14:15:00Z',
      },
    ],
    createdAt: '2026-02-14T09:12:00Z',
    updatedAt: '2026-07-18T14:15:00Z',
  },
  {
    id: 'cust_103',
    name: 'Vishnu Vardhan',
    mobile: '+91 91234 56789',
    email: 'vishnu@vishnudistributors.com',
    businessName: 'Vishnu Vardhan Regional Distributors',
    gstNumber: '29CCCDD9012K1Z2',
    customerType: 'Distributor',
    address: '504 Ring Road Distribution Zone, Bengaluru, KA - 560027',
    status: 'Lead',
    followUpDate: '2026-07-24',
    notes: 'High volume distributor inquiry from South Zone. Pending GST verification.',
    followUps: [
      {
        id: 'fup_3',
        note: 'Sent product catalog and price tier sheet. Scheduled follow-up call for contract terms.',
        followUpDate: '2026-07-20',
        createdBy: 'usr_sales',
        createdByName: 'David Reynolds',
        createdAt: '2026-07-20T11:00:00Z',
      },
    ],
    createdAt: '2026-06-01T11:20:00Z',
    updatedAt: '2026-07-20T11:00:00Z',
  },
  {
    id: 'cust_104',
    name: 'Uday Krishna',
    mobile: '+91 99887 76655',
    email: 'uday@udaykrishna.com',
    businessName: 'Uday Krishna General Store',
    gstNumber: '07DDDMM3456L1Z4',
    customerType: 'Retail',
    address: '12 Main Bazaar, Connaught Place, New Delhi, DL - 110001',
    status: 'Inactive',
    followUpDate: '',
    notes: 'Account temporarily paused pending overdue payment settlement.',
    followUps: [],
    createdAt: '2025-11-20T10:00:00Z',
    updatedAt: '2026-05-10T16:00:00Z',
  },
];

// Initial Products
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'Heavy Duty Cordless Impact Drill 20V',
    sku: 'PWR-DRL-01',
    category: 'Power Tools',
    unitPrice: 4850,
    currentStock: 45,
    minStockAlert: 15,
    location: 'Warehouse A - Rack 04B',
    description: '20V Max Lithium-Ion Cordless Drill Driver with 2 Batteries and fast charger.',
    createdAt: '2026-01-05T10:00:00Z',
    updatedAt: '2026-07-20T12:00:00Z',
  },
  {
    id: 'prod_2',
    name: 'Industrial Safety Boots (Steel Toe - Size 9)',
    sku: 'SAF-BOT-09',
    category: 'Safety Equipment',
    unitPrice: 1650,
    currentStock: 8, // Low Stock Alert!
    minStockAlert: 20,
    location: 'Warehouse B - Shelf 12A',
    description: 'High durability oil-resistant steel toe safety boots meeting IS 15298 specs.',
    createdAt: '2026-01-15T09:00:00Z',
    updatedAt: '2026-07-21T08:30:00Z',
  },
  {
    id: 'prod_3',
    name: 'Digital Multimeter & Circuit Tester',
    sku: 'ELE-MM-02',
    category: 'Electronics',
    unitPrice: 1200,
    currentStock: 62,
    minStockAlert: 10,
    location: 'Warehouse A - Rack 01C',
    description: 'Auto-ranging True RMS Digital Multimeter with backlit display and probes.',
    createdAt: '2026-02-01T14:00:00Z',
    updatedAt: '2026-07-18T10:00:00Z',
  },
  {
    id: 'prod_4',
    name: 'High Precision Torque Wrench Set',
    sku: 'TL-WRN-05',
    category: 'Hand Tools',
    unitPrice: 2400,
    currentStock: 5, // Low Stock Alert!
    minStockAlert: 12,
    location: 'Warehouse A - Rack 03A',
    description: '1/2 inch drive dual-direction click torque wrench set with protective case.',
    createdAt: '2026-02-10T11:00:00Z',
    updatedAt: '2026-07-19T15:00:00Z',
  },
  {
    id: 'prod_5',
    name: 'LED Industrial High Bay Light 150W',
    sku: 'LGT-HB-150',
    category: 'Lighting',
    unitPrice: 3100,
    currentStock: 30,
    minStockAlert: 8,
    location: 'Warehouse C - Zone 02',
    description: '150W 22500 Lumens IP65 Waterproof LED Bay fixture for factory floors.',
    createdAt: '2026-03-01T08:00:00Z',
    updatedAt: '2026-07-15T11:20:00Z',
  },
  {
    id: 'prod_6',
    name: 'Automotive Hydraulic Floor Jack 3-Ton',
    sku: 'AUT-JCK-03',
    category: 'Automotive',
    unitPrice: 6500,
    currentStock: 18,
    minStockAlert: 5,
    location: 'Warehouse B - Heavy Bay 01',
    description: 'Heavy duty quick lift steel hydraulic service jack.',
    createdAt: '2026-03-12T13:00:00Z',
    updatedAt: '2026-07-10T16:00:00Z',
  },
  {
    id: 'prod_7',
    name: 'Brushless Angle Grinder 125mm 1200W',
    sku: 'PWR-GRN-12',
    category: 'Power Tools',
    unitPrice: 3800,
    currentStock: 3, // Low Stock Alert!
    minStockAlert: 10,
    location: 'Warehouse A - Rack 04C',
    description: '125mm high efficiency electric grinder with variable speed kickback control.',
    createdAt: '2026-03-15T09:00:00Z',
    updatedAt: '2026-07-21T14:00:00Z',
  },
  {
    id: 'prod_8',
    name: 'Armored Flexible Copper Cable 3-Core (100m)',
    sku: 'CBL-ARM-3C',
    category: 'Electronics',
    unitPrice: 8900,
    currentStock: 25,
    minStockAlert: 6,
    location: 'Warehouse C - Drum Rack 01',
    description: 'Heavy duty industrial armored copper wiring drum suitable for underground routing.',
    createdAt: '2026-04-02T10:30:00Z',
    updatedAt: '2026-07-17T09:15:00Z',
  },
  {
    id: 'prod_9',
    name: 'Pneumatic Air Compressor 50L 2.5HP',
    sku: 'PNM-CMP-50',
    category: 'Automotive',
    unitPrice: 14200,
    currentStock: 12,
    minStockAlert: 4,
    location: 'Warehouse B - Heavy Bay 04',
    description: 'Direct drive oil-free quiet air compressor for paint guns & impact wrenches.',
    createdAt: '2026-04-18T12:00:00Z',
    updatedAt: '2026-07-14T16:40:00Z',
  },
  {
    id: 'prod_10',
    name: 'Full Body Safety Harness Kit with Lanyard',
    sku: 'SAF-HAR-01',
    category: 'Safety Equipment',
    unitPrice: 2150,
    currentStock: 55,
    minStockAlert: 15,
    location: 'Warehouse B - Shelf 08C',
    description: 'ANSI & EN361 certified scaffolding fall arrest harness with shock absorber.',
    createdAt: '2026-05-01T11:00:00Z',
    updatedAt: '2026-07-12T10:00:00Z',
  },
  {
    id: 'prod_11',
    name: 'Laser Distance Meter 100m Precision',
    sku: 'ELE-LSR-100',
    category: 'Electronics',
    unitPrice: 2950,
    currentStock: 4, // Low Stock Alert!
    minStockAlert: 8,
    location: 'Warehouse A - Counter Cabinet',
    description: 'High accuracy handheld laser measurer with Pythagorean area calculation.',
    createdAt: '2026-05-10T15:20:00Z',
    updatedAt: '2026-07-20T17:00:00Z',
  },
  {
    id: 'prod_12',
    name: 'Heavy Duty Bench Vise 6-Inch Cast Iron',
    sku: 'TL-VIS-06',
    category: 'Hand Tools',
    unitPrice: 4200,
    currentStock: 22,
    minStockAlert: 5,
    location: 'Warehouse A - Heavy Rack 02',
    description: 'Forged steel bench vice with 360-degree swivel base & hardened serrated jaws.',
    createdAt: '2026-06-05T08:30:00Z',
    updatedAt: '2026-07-11T13:10:00Z',
  },
];

// Initial Sales Challans
export const INITIAL_CHALLANS: Challan[] = [
  {
    id: 'chl_1001',
    challanNumber: 'SCH-2026-0001',
    customerId: 'cust_101',
    customerSnapshot: {
      id: 'cust_101',
      name: 'Malla Reddy',
      businessName: 'Malla Reddy Hardware & Supply Co.',
      mobile: '+91 98200 12345',
      email: 'malla.reddy@mallareddy.in',
      address: '142 Industrial Estate, Phase II, Mumbai, MH - 400093',
      gstNumber: '27AAACM1234H1Z5',
    },
    items: [
      {
        productId: 'prod_1',
        productName: 'Heavy Duty Cordless Impact Drill 20V',
        sku: 'PWR-DRL-01',
        unitPrice: 4850,
        quantity: 5,
        subtotal: 24250,
      },
      {
        productId: 'prod_3',
        productName: 'Digital Multimeter & Circuit Tester',
        sku: 'ELE-MM-02',
        unitPrice: 1200,
        quantity: 10,
        subtotal: 12000,
      },
    ],
    totalQuantity: 15,
    totalAmount: 36250,
    status: 'Confirmed',
    notes: 'Urgent site delivery requested via Metro Logistics.',
    createdBy: 'usr_sales',
    createdByName: 'David Reynolds',
    createdAt: '2026-07-15T09:30:00Z',
    confirmedAt: '2026-07-15T09:35:00Z',
  },
  {
    id: 'chl_1002',
    challanNumber: 'SCH-2026-0002',
    customerId: 'cust_102',
    customerSnapshot: {
      id: 'cust_102',
      name: 'Bunny',
      businessName: 'Bunny Retail Outlet',
      mobile: '+91 98765 43210',
      email: 'bunny@bunnyretail.com',
      address: '88 Commercial Street, Ahmedabad, GJ - 380001',
      gstNumber: '24BBCCP5678J1Z9',
    },
    items: [
      {
        productId: 'prod_2',
        productName: 'Industrial Safety Boots (Steel Toe - Size 9)',
        sku: 'SAF-BOT-09',
        unitPrice: 1650,
        quantity: 4,
        subtotal: 6600,
      },
      {
        productId: 'prod_5',
        productName: 'LED Industrial High Bay Light 150W',
        sku: 'LGT-HB-150',
        unitPrice: 3100,
        quantity: 2,
        subtotal: 6200,
      },
    ],
    totalQuantity: 6,
    totalAmount: 12800,
    status: 'Draft',
    notes: 'Pending final confirmation on delivery slot.',
    createdBy: 'usr_sales',
    createdByName: 'David Reynolds',
    createdAt: '2026-07-21T11:00:00Z',
  },
];

// Initial Stock Movement Logs
export const INITIAL_STOCK_LOGS: StockLog[] = [
  {
    id: 'log_1',
    productId: 'prod_1',
    productName: 'Heavy Duty Cordless Impact Drill 20V',
    sku: 'PWR-DRL-01',
    quantityChanged: 50,
    movementType: 'IN',
    reason: 'Initial Vendor Shipment Intake (PO-984)',
    createdBy: 'usr_wh',
    createdByName: 'Marcus Brody',
    timestamp: '2026-07-10T08:00:00Z',
  },
  {
    id: 'log_2',
    productId: 'prod_1',
    productName: 'Heavy Duty Cordless Impact Drill 20V',
    sku: 'PWR-DRL-01',
    quantityChanged: 5,
    movementType: 'OUT',
    reason: 'Sales Challan #SCH-2026-0001 dispatch',
    createdBy: 'usr_sales',
    createdByName: 'David Reynolds',
    timestamp: '2026-07-15T09:35:00Z',
  },
  {
    id: 'log_3',
    productId: 'prod_2',
    productName: 'Industrial Safety Boots (Steel Toe - Size 9)',
    sku: 'SAF-BOT-09',
    quantityChanged: 12,
    movementType: 'OUT',
    reason: 'Stock Audit Adjustment (Damaged box clearance)',
    createdBy: 'usr_wh',
    createdByName: 'Marcus Brody',
    timestamp: '2026-07-21T08:30:00Z',
  },
];

class DatabaseService {
  public customers: Customer[] = [...INITIAL_CUSTOMERS];
  public products: Product[] = [...INITIAL_PRODUCTS];
  public challans: Challan[] = [...INITIAL_CHALLANS];
  public stockLogs: StockLog[] = [...INITIAL_STOCK_LOGS];

  // Helper to generate next auto incremental Challan Number
  public generateChallanNumber(): string {
    const year = new Date().getFullYear();
    const count = this.challans.length + 1;
    const formattedCount = String(count).padStart(4, '0');
    return `SCH-${year}-${formattedCount}`;
  }

  // Helper to record stock log
  public logStockMovement(
    productId: string,
    productName: string,
    sku: string,
    quantityChanged: number,
    movementType: 'IN' | 'OUT',
    reason: string,
    createdBy: string,
    createdByName: string
  ): StockLog {
    const log: StockLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      productId,
      productName,
      sku,
      quantityChanged,
      movementType,
      reason,
      createdBy,
      createdByName,
      timestamp: new Date().toISOString(),
    };
    this.stockLogs.unshift(log);
    return log;
  }
}

export const db = new DatabaseService();
