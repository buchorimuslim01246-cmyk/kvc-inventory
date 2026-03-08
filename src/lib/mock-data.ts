export interface Variant {
  id: string;
  color: string;
  size: string;
  sku: string;
  stockQuantity: number;
  unitCost: number;
}

export interface Product {
  id: string;
  name: string;
  aliasName: string;
  category: string;
  variants: Variant[];
  createdAt: string;
}

export const CATEGORIES = [
  "Gamis",
  "Khimar",
  "Hijab",
  "Tunik",
  "Rok",
  "Celana",
  "Mukena",
  "Abaya",
];

export const COLORS = [
  "Hitam",
  "Putih",
  "Navy",
  "Maroon",
  "Dusty Pink",
  "Sage Green",
  "Mocca",
  "Abu-abu",
  "Cream",
  "Coklat",
];

export const SIZES = ["S", "M", "L", "XL", "XXL", "All Size"];

export const mockProducts: Product[] = [
  {
    id: "prod-001",
    name: "Gamis Aisyah Premium",
    aliasName: "GAP",
    category: "Gamis",
    createdAt: "2024-05-10",
    variants: [
      { id: "var-001", color: "Hitam", size: "M", sku: "GAP-HTM-M", stockQuantity: 15, unitCost: 85000 },
      { id: "var-002", color: "Hitam", size: "L", sku: "GAP-HTM-L", stockQuantity: 12, unitCost: 85000 },
      { id: "var-003", color: "Hitam", size: "XL", sku: "GAP-HTM-XL", stockQuantity: 8, unitCost: 90000 },
      { id: "var-004", color: "Navy", size: "M", sku: "GAP-NVY-M", stockQuantity: 10, unitCost: 85000 },
      { id: "var-005", color: "Navy", size: "L", sku: "GAP-NVY-L", stockQuantity: 6, unitCost: 85000 },
      { id: "var-006", color: "Dusty Pink", size: "M", sku: "GAP-DPK-M", stockQuantity: 20, unitCost: 85000 },
    ],
  },
  {
    id: "prod-002",
    name: "Khimar Zafira Jumbo",
    aliasName: "KZJ",
    category: "Khimar",
    createdAt: "2024-05-12",
    variants: [
      { id: "var-007", color: "Hitam", size: "All Size", sku: "KZJ-HTM-AS", stockQuantity: 25, unitCost: 45000 },
      { id: "var-008", color: "Putih", size: "All Size", sku: "KZJ-PTH-AS", stockQuantity: 18, unitCost: 45000 },
      { id: "var-009", color: "Mocca", size: "All Size", sku: "KZJ-MCC-AS", stockQuantity: 14, unitCost: 45000 },
    ],
  },
  {
    id: "prod-003",
    name: "Tunik Khadijah Daily",
    aliasName: "TKD",
    category: "Tunik",
    createdAt: "2024-05-15",
    variants: [
      { id: "var-010", color: "Sage Green", size: "S", sku: "TKD-SGR-S", stockQuantity: 5, unitCost: 65000 },
      { id: "var-011", color: "Sage Green", size: "M", sku: "TKD-SGR-M", stockQuantity: 0, unitCost: 65000 },
      { id: "var-012", color: "Abu-abu", size: "L", sku: "TKD-ABU-L", stockQuantity: 3, unitCost: 65000 },
      { id: "var-013", color: "Cream", size: "M", sku: "TKD-CRM-M", stockQuantity: 11, unitCost: 65000 },
    ],
  },
  {
    id: "prod-004",
    name: "Abaya Hajar Exclusive",
    aliasName: "AHE",
    category: "Abaya",
    createdAt: "2024-05-18",
    variants: [
      { id: "var-014", color: "Hitam", size: "M", sku: "AHE-HTM-M", stockQuantity: 7, unitCost: 120000 },
      { id: "var-015", color: "Hitam", size: "L", sku: "AHE-HTM-L", stockQuantity: 4, unitCost: 125000 },
      { id: "var-016", color: "Maroon", size: "L", sku: "AHE-MRN-L", stockQuantity: 9, unitCost: 125000 },
    ],
  },
];

export function getTotalStock(): number {
  return mockProducts.reduce(
    (sum, p) => sum + p.variants.reduce((vs, v) => vs + v.stockQuantity, 0),
    0
  );
}

export function getTotalProducts(): number {
  return mockProducts.length;
}

export function getTotalVariants(): number {
  return mockProducts.reduce((sum, p) => sum + p.variants.length, 0);
}

export function getLowStockVariants(): Variant[] {
  return mockProducts.flatMap((p) =>
    p.variants.filter((v) => v.stockQuantity <= 5 && v.stockQuantity > 0)
  );
}

export function getOutOfStockVariants(): Variant[] {
  return mockProducts.flatMap((p) =>
    p.variants.filter((v) => v.stockQuantity === 0)
  );
}

export function getStockValue(): number {
  return mockProducts.reduce(
    (sum, p) =>
      sum + p.variants.reduce((vs, v) => vs + v.stockQuantity * v.unitCost, 0),
    0
  );
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// ---- Supplier Types & Mock Data ----

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: string;
}

export const mockSuppliers: Supplier[] = [
  { id: "sup-001", name: "CV Busana Syari", phone: "081234567890", address: "Jl. Tekstil No. 12, Bandung", notes: "Supplier utama gamis & abaya", createdAt: "2024-04-01" },
  { id: "sup-002", name: "UD Kain Makmur", phone: "081298765432", address: "Jl. Pasar Baru No. 5, Jakarta", notes: "Khimar & hijab", createdAt: "2024-04-05" },
  { id: "sup-003", name: "PT Textile Nusantara", phone: "081355566677", address: "Jl. Industri Raya No. 88, Surabaya", notes: "Kain premium import", createdAt: "2024-04-10" },
  { id: "sup-004", name: "Toko Kain Pasar Tanah Abang", phone: "081211122233", address: "Blok A Lt. 3, Pasar Tanah Abang, Jakarta", notes: "", createdAt: "2024-04-12" },
  { id: "sup-005", name: "CV Jahit Berkah", phone: "081377788899", address: "Jl. Konveksi No. 7, Solo", notes: "Jasa jahit & supply bahan", createdAt: "2024-04-15" },
];

export function getSupplierById(id: string): Supplier | undefined {
  return mockSuppliers.find((s) => s.id === id);
}

// ---- Inbound Order Types & Mock Data ----

export type InboundStatus = "Draft" | "Received" | "Cancelled";

export interface InboundItem {
  id: string;
  productId: string;
  productName: string;
  variantId: string;
  color: string;
  size: string;
  sku: string;
  quantity: number;
  unitCost: number;
}

export interface InboundOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplierName: string;
  status: InboundStatus;
  items: InboundItem[];
  notes: string;
  createdAt: string;
  receivedAt?: string;
}

export const mockInboundOrders: InboundOrder[] = [
  {
    id: "inb-001",
    orderNumber: "INB-2024-001",
    supplierId: "sup-001",
    supplierName: "CV Busana Syari",
    status: "Received",
    createdAt: "2024-05-08",
    receivedAt: "2024-05-10",
    notes: "Restock bulanan gamis bestseller",
    items: [
      { id: "ii-001", productId: "prod-001", productName: "Gamis Aisyah Premium", variantId: "var-001", color: "Hitam", size: "M", sku: "GAP-HTM-M", quantity: 15, unitCost: 85000 },
      { id: "ii-002", productId: "prod-001", productName: "Gamis Aisyah Premium", variantId: "var-002", color: "Hitam", size: "L", sku: "GAP-HTM-L", quantity: 12, unitCost: 85000 },
      { id: "ii-003", productId: "prod-001", productName: "Gamis Aisyah Premium", variantId: "var-004", color: "Navy", size: "M", sku: "GAP-NVY-M", quantity: 10, unitCost: 85000 },
    ],
  },
  {
    id: "inb-002",
    orderNumber: "INB-2024-002",
    supplierId: "sup-002",
    supplierName: "UD Kain Makmur",
    status: "Received",
    createdAt: "2024-05-11",
    receivedAt: "2024-05-12",
    notes: "Order khimar baru",
    items: [
      { id: "ii-004", productId: "prod-002", productName: "Khimar Zafira Jumbo", variantId: "var-007", color: "Hitam", size: "All Size", sku: "KZJ-HTM-AS", quantity: 25, unitCost: 45000 },
      { id: "ii-005", productId: "prod-002", productName: "Khimar Zafira Jumbo", variantId: "var-008", color: "Putih", size: "All Size", sku: "KZJ-PTH-AS", quantity: 18, unitCost: 45000 },
    ],
  },
  {
    id: "inb-003",
    orderNumber: "INB-2024-003",
    supplierId: "sup-003",
    supplierName: "PT Textile Nusantara",
    status: "Draft",
    createdAt: "2024-05-20",
    notes: "Persiapan stok Lebaran",
    items: [
      { id: "ii-006", productId: "prod-004", productName: "Abaya Hajar Exclusive", variantId: "var-014", color: "Hitam", size: "M", sku: "AHE-HTM-M", quantity: 20, unitCost: 120000 },
      { id: "ii-007", productId: "prod-004", productName: "Abaya Hajar Exclusive", variantId: "var-016", color: "Maroon", size: "L", sku: "AHE-MRN-L", quantity: 15, unitCost: 125000 },
    ],
  },
];

export function getInboundTotal(order: InboundOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
}

export function getInboundTotalQty(order: InboundOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

// ---- Stock Opname Types & Mock Data ----

export type OpnameStatus = "Dalam Proses" | "Menunggu Approval" | "Disetujui" | "Ditolak";

export interface OpnameItem {
  id: string;
  productId: string;
  productName: string;
  variantId: string;
  color: string;
  size: string;
  sku: string;
  systemStock: number;
  physicalStock: number | null;
}

export interface OpnameSession {
  id: string;
  sessionNumber: string;
  status: OpnameStatus;
  createdAt: string;
  completedAt?: string;
  approvedAt?: string;
  notes: string;
  items: OpnameItem[];
}

function buildOpnameItems(): OpnameItem[] {
  return mockProducts.flatMap((p) =>
    p.variants.map((v) => ({
      id: `oi-${v.id}`,
      productId: p.id,
      productName: p.name,
      variantId: v.id,
      color: v.color,
      size: v.size,
      sku: v.sku,
      systemStock: v.stockQuantity,
      physicalStock: null,
    }))
  );
}

export const mockOpnameSessions: OpnameSession[] = [
  {
    id: "opn-001",
    sessionNumber: "OPN-2024-W20",
    status: "Disetujui",
    createdAt: "2024-05-13",
    completedAt: "2024-05-13",
    approvedAt: "2024-05-14",
    notes: "Opname mingguan rutin",
    items: [
      { id: "oi-a1", productId: "prod-001", productName: "Gamis Aisyah Premium", variantId: "var-001", color: "Hitam", size: "M", sku: "GAP-HTM-M", systemStock: 15, physicalStock: 15 },
      { id: "oi-a2", productId: "prod-001", productName: "Gamis Aisyah Premium", variantId: "var-002", color: "Hitam", size: "L", sku: "GAP-HTM-L", systemStock: 12, physicalStock: 11 },
      { id: "oi-a3", productId: "prod-002", productName: "Khimar Zafira Jumbo", variantId: "var-007", color: "Hitam", size: "All Size", sku: "KZJ-HTM-AS", systemStock: 25, physicalStock: 25 },
    ],
  },
  {
    id: "opn-002",
    sessionNumber: "OPN-2024-W21",
    status: "Menunggu Approval",
    createdAt: "2024-05-20",
    completedAt: "2024-05-20",
    notes: "Ada selisih di tunik",
    items: [
      { id: "oi-b1", productId: "prod-003", productName: "Tunik Khadijah Daily", variantId: "var-010", color: "Sage Green", size: "S", sku: "TKD-SGR-S", systemStock: 5, physicalStock: 4 },
      { id: "oi-b2", productId: "prod-003", productName: "Tunik Khadijah Daily", variantId: "var-011", color: "Sage Green", size: "M", sku: "TKD-SGR-M", systemStock: 0, physicalStock: 0 },
      { id: "oi-b3", productId: "prod-003", productName: "Tunik Khadijah Daily", variantId: "var-012", color: "Abu-abu", size: "L", sku: "TKD-ABU-L", systemStock: 3, physicalStock: 2 },
      { id: "oi-b4", productId: "prod-003", productName: "Tunik Khadijah Daily", variantId: "var-013", color: "Cream", size: "M", sku: "TKD-CRM-M", systemStock: 11, physicalStock: 11 },
    ],
  },
];

export function getOpnameDiscrepancies(session: OpnameSession): OpnameItem[] {
  return session.items.filter(
    (item) => item.physicalStock !== null && item.physicalStock !== item.systemStock
  );
}

export function getOpnameTotalItems(session: OpnameSession): number {
  return session.items.length;
}

export function getOpnameCountedItems(session: OpnameSession): number {
  return session.items.filter((item) => item.physicalStock !== null).length;
}
