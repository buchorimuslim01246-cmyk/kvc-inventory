// ---- Product Types ----

export type ProductCategory = "Vegetable" | "Fruit" | "Leaves" | "Dry Goods" | "Seasoning" | "Dairy" | "Meat" | "Seafood" | "Beverage" | "Packaging" | "Cleaning" | "Ready to Eat" | "Other";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Vegetable", "Fruit", "Leaves", "Dry Goods", "Seasoning",
  "Dairy", "Meat", "Seafood", "Beverage", "Packaging", "Cleaning", "Ready to Eat", "Other",
];

export const UNITS = [
  "kg", "pack", "pcs", "gallon", "btl", "tin", "dus", "ctn", "ball", "jerigen", "lusin", "box",
];

export interface Product {
  id: string;
  sku: string;
  itemName: string;
  alias: string;
  category: ProductCategory;
  unit: string;
  buyPrice: number;
  sellPrice: number;
  stockBalance: number;
  createdAt: string;
}

export const mockProducts: Product[] = [
  { id: "prod-001", sku: "IT00605_N", itemName: "Dry Goods _ SAUCE SWEET SOY ABC 6KG (GAL)", alias: "ABC Kecap Manis", category: "Dry Goods", unit: "gallon", buyPrice: 180000, sellPrice: 201500, stockBalance: 10, createdAt: "2024-04-01" },
  { id: "prod-002", sku: "IT00590_N", itemName: "Dry Goods _ SAUCE CHILI ABC 5.5KG (GAL)", alias: "ABC Saus Sambal", category: "Dry Goods", unit: "gallon", buyPrice: 165000, sellPrice: 188500, stockBalance: 8, createdAt: "2024-04-01" },
  { id: "prod-003", sku: "IT00609_N", itemName: "Dry Goods _ SAUCE TOMATO ABC 5.7KG (GAL)", alias: "ABC Saus Tomat", category: "Dry Goods", unit: "gallon", buyPrice: 130000, sellPrice: 149500, stockBalance: 12, createdAt: "2024-04-01" },
  { id: "prod-004", sku: "IT00699", itemName: "Fruit _ AVOCADO LOCAL 1KG (KG)", alias: "Alpukat Matang", category: "Fruit", unit: "kg", buyPrice: 22000, sellPrice: 29000, stockBalance: 25, createdAt: "2024-04-01" },
  { id: "prod-005", sku: "IT00695", itemName: "Fruit _ APPLE FUJI IMPORT 1KG (KG)", alias: "Apel Fuji Import", category: "Fruit", unit: "kg", buyPrice: 35000, sellPrice: 42000, stockBalance: 30, createdAt: "2024-04-01" },
  { id: "prod-006", sku: "IT01038", itemName: "Vegetables _ ONION Large/Bombay LOCAL 1KG (KG)", alias: "Bawang Bombay", category: "Vegetable", unit: "kg", buyPrice: 24000, sellPrice: 30000, stockBalance: 22, createdAt: "2024-04-01" },
  { id: "prod-007", sku: "IT01027", itemName: "Vegetables _ GARLIC LOCAL 1KG (KG)", alias: "Bawang Putih", category: "Vegetable", unit: "kg", buyPrice: 36000, sellPrice: 44000, stockBalance: 15, createdAt: "2024-04-01" },
  { id: "prod-008", sku: "IT00981", itemName: "Vegetable _ GARLIC PEELED & CLEANED LOCAL 1KG (KG)", alias: "Bawang Putih Kupas", category: "Vegetable", unit: "kg", buyPrice: 40000, sellPrice: 49000, stockBalance: 18, createdAt: "2024-04-01" },
  { id: "prod-009", sku: "IT00959", itemName: "Vegetable _ BABY BEAN FRENCH LOCAL 1KG (KG)", alias: "Baby Buncis", category: "Vegetable", unit: "kg", buyPrice: 28000, sellPrice: 35000, stockBalance: 5, createdAt: "2024-04-01" },
  { id: "prod-010", sku: "IT00802", itemName: "Leaves _ SPINACH LOCAL 1KG (KG)", alias: "Bayam", category: "Leaves", unit: "kg", buyPrice: 25000, sellPrice: 32000, stockBalance: 0, createdAt: "2024-04-01" },
  { id: "prod-011", sku: "IT00740", itemName: "Fruit _ STAR FRUIT LOCAL 1KG (KG)", alias: "Belimbing", category: "Fruit", unit: "kg", buyPrice: 16000, sellPrice: 21000, stockBalance: 10, createdAt: "2024-04-01" },
  { id: "prod-012", sku: "IT00438", itemName: "Dry Goods _ FRIED ONION LOCAL 1KG (KG)", alias: "Bawang Merah Goreng", category: "Dry Goods", unit: "kg", buyPrice: 85000, sellPrice: 110000, stockBalance: 3, createdAt: "2024-04-01" },
  { id: "prod-013", sku: "IT00940_N", itemName: "Seasoning _ PENYEDAP RASA AJINOMOTO 1KG (PK)", alias: "Ajinomoto 1 kg", category: "Seasoning", unit: "pack", buyPrice: 48000, sellPrice: 58500, stockBalance: 20, createdAt: "2024-04-01" },
  { id: "prod-014", sku: "IT00713", itemName: "Fruit _ GRAPE Black IMPORT 1KG (KG)", alias: "Anggur Autumn", category: "Fruit", unit: "kg", buyPrice: 95000, sellPrice: 117000, stockBalance: 7, createdAt: "2024-04-01" },
  { id: "prod-015", sku: "IT01060_N", itemName: "Water _ MINERAL WATER GALLON REFILL AQUA 19L (GAL)", alias: "Aqua Galon 19 L", category: "Beverage", unit: "gallon", buyPrice: 20000, sellPrice: 25000, stockBalance: 40, createdAt: "2024-04-01" },
];

// ---- Helper Functions ----

export function getTotalProducts(): number {
  return mockProducts.length;
}

export function getTotalStock(): number {
  return mockProducts.reduce((sum, p) => sum + p.stockBalance, 0);
}

export function getLowStockProducts(): Product[] {
  return mockProducts.filter((p) => p.stockBalance > 0 && p.stockBalance <= 5);
}

export function getOutOfStockProducts(): Product[] {
  return mockProducts.filter((p) => p.stockBalance === 0);
}

export function getStockValue(): number {
  return mockProducts.reduce((sum, p) => sum + p.stockBalance * p.buyPrice, 0);
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function getMargin(product: Product): number {
  if (product.sellPrice === 0) return 0;
  return ((product.sellPrice - product.buyPrice) / product.sellPrice) * 100;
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
  { id: "sup-001", name: "CV Segar Abadi", phone: "081234567890", address: "Jl. Pasar Induk No. 12, Jakarta", notes: "Supplier sayuran & buah segar", createdAt: "2024-04-01" },
  { id: "sup-002", name: "PT Pangan Nusantara", phone: "081298765432", address: "Jl. Industri Raya No. 5, Tangerang", notes: "Dry goods & seasoning", createdAt: "2024-04-05" },
  { id: "sup-003", name: "UD Makmur Jaya", phone: "081355566677", address: "Jl. Raya Bogor KM 30, Bogor", notes: "Buah import", createdAt: "2024-04-10" },
];

export function getSupplierById(id: string): Supplier | undefined {
  return mockSuppliers.find((s) => s.id === id);
}

// ---- Customer Types & Mock Data ----

export interface Customer {
  id: string;
  name: string;
  alias: string;
  address: string;
  pic: string;
  phone: string;
  notes: string;
  createdAt: string;
}

export const mockCustomers: Customer[] = [
  { id: "cust-001", name: "RSPI Bintaro", alias: "RSPI-B", address: "CBD Emerald Blok CE/C, Jl. Boulevard Bintaro Jaya No.1, Parigi, Kec. Pd. Aren, Kota Tangerang Selatan, Banten 15227", pic: "Bu Sari", phone: "021-27625500", notes: "", createdAt: "2024-04-01" },
  { id: "cust-002", name: "RSPI Puri Indah", alias: "RSPI-PI", address: "Jl. Puri Indah Raya Blok S-2, Kembangan Sel., Kembangan, Jakarta Barat", pic: "Pak Andi", phone: "021-25695200", notes: "", createdAt: "2024-04-01" },
  { id: "cust-003", name: "Bethsaida Hospital", alias: "BETH", address: "CBD Boulevard, Jl. Boulevard Barat Raya, Klp. Gading, Jakarta Utara", pic: "Bu Rina", phone: "021-29675888", notes: "", createdAt: "2024-04-01" },
  { id: "cust-004", name: "Google Indonesia", alias: "GOOGLE", address: "Pacific Century Place, SCBD Lot 10, Jakarta Selatan", pic: "Pak Budi", phone: "021-50823000", notes: "Office pantry supply", createdAt: "2024-04-05" },
  { id: "cust-005", name: "Hyundai Motor Indonesia", alias: "HYUNDAI", address: "Jl. Sultan Iskandar Muda No.81, Jakarta Selatan", pic: "Bu Maya", phone: "021-27808888", notes: "Canteen supply", createdAt: "2024-04-10" },
  { id: "cust-006", name: "SoKitchen", alias: "SOK", address: "Jl. Kemang Raya No.45, Jakarta Selatan", pic: "Chef Danny", phone: "0812-9988-7766", notes: "Cloud kitchen", createdAt: "2024-04-12" },
];

// ---- Inbound Order Types & Mock Data ----

export type InboundStatus = "Draft" | "Received" | "Cancelled";

export interface InboundItem {
  id: string;
  productId: string;
  alias: string;
  sku: string;
  unit: string;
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
    supplierName: "CV Segar Abadi",
    status: "Received",
    createdAt: "2024-05-08",
    receivedAt: "2024-05-10",
    notes: "Restock sayuran mingguan",
    items: [
      { id: "ii-001", productId: "prod-006", alias: "Bawang Bombay", sku: "IT01038", unit: "kg", quantity: 20, unitCost: 24000 },
      { id: "ii-002", productId: "prod-008", alias: "Bawang Putih Kupas", sku: "IT00981", unit: "kg", quantity: 15, unitCost: 40000 },
      { id: "ii-003", productId: "prod-009", alias: "Baby Buncis", sku: "IT00959", unit: "kg", quantity: 10, unitCost: 28000 },
    ],
  },
  {
    id: "inb-002",
    orderNumber: "INB-2024-002",
    supplierId: "sup-002",
    supplierName: "PT Pangan Nusantara",
    status: "Draft",
    createdAt: "2024-05-20",
    notes: "Order bulanan dry goods",
    items: [
      { id: "ii-004", productId: "prod-001", alias: "ABC Kecap Manis", sku: "IT00605_N", unit: "gallon", quantity: 10, unitCost: 180000 },
      { id: "ii-005", productId: "prod-013", alias: "Ajinomoto 1 kg", sku: "IT00940_N", unit: "pack", quantity: 20, unitCost: 48000 },
    ],
  },
];

export function getInboundTotal(order: InboundOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
}

export function getInboundTotalQty(order: InboundOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

// ---- Delivery Order Types & Mock Data ----

export type DOStatus = "Draft" | "Menunggu Approval" | "Approved" | "Dikirim" | "Diterima" | "Dibatalkan";

export interface DOItem {
  id: string;
  productId: string;
  alias: string;
  sku: string;
  unit: string;
  quantity: number;
  sellPrice: number;
}

export interface DeliveryOrder {
  id: string;
  doNumber: string;
  customerId: string;
  customerName: string;
  customerAddress: string;
  status: DOStatus;
  items: DOItem[];
  notes: string;
  createdAt: string;
  deliveredAt?: string;
}

export const mockDeliveryOrders: DeliveryOrder[] = [
  {
    id: "do-001",
    doNumber: "DO-2024-001",
    customerId: "cust-001",
    customerName: "RSPI Bintaro",
    customerAddress: "CBD Emerald Blok CE/C, Jl. Boulevard Bintaro Jaya No.1, Parigi, Kec. Pd. Aren, Kota Tangerang Selatan, Banten 15227",
    status: "Diterima",
    createdAt: "2026-02-07",
    deliveredAt: "2026-02-07",
    notes: "Pengiriman rutin Jumat",
    items: [
      { id: "di-001", productId: "prod-004", alias: "Alpukat Matang", sku: "IT00699", unit: "kg", quantity: 2, sellPrice: 29000 },
      { id: "di-002", productId: "prod-005", alias: "Apel Fuji Import", sku: "IT00695", unit: "kg", quantity: 10, sellPrice: 42000 },
      { id: "di-003", productId: "prod-006", alias: "Bawang Bombay", sku: "IT01038", unit: "kg", quantity: 6, sellPrice: 30000 },
      { id: "di-004", productId: "prod-008", alias: "Bawang Putih Kupas", sku: "IT00981", unit: "kg", quantity: 9, sellPrice: 49000 },
    ],
  },
  {
    id: "do-002",
    doNumber: "DO-2024-002",
    customerId: "cust-004",
    customerName: "Google Indonesia",
    customerAddress: "Pacific Century Place, SCBD Lot 10, Jakarta Selatan",
    status: "Draft",
    createdAt: "2026-02-10",
    notes: "Weekly pantry supply",
    items: [
      { id: "di-005", productId: "prod-005", alias: "Apel Fuji Import", sku: "IT00695", unit: "kg", quantity: 15, sellPrice: 42000 },
      { id: "di-006", productId: "prod-014", alias: "Anggur Autumn", sku: "IT00713", unit: "kg", quantity: 5, sellPrice: 117000 },
      { id: "di-007", productId: "prod-015", alias: "Aqua Galon 19 L", sku: "IT01060_N", unit: "gallon", quantity: 20, sellPrice: 25000 },
    ],
  },
  {
    id: "do-003",
    doNumber: "DO-2024-003",
    customerId: "cust-003",
    customerName: "Bethsaida Hospital",
    customerAddress: "CBD Boulevard, Jl. Boulevard Barat Raya, Klp. Gading, Jakarta Utara",
    status: "Dikirim",
    createdAt: "2026-02-12",
    notes: "",
    items: [
      { id: "di-008", productId: "prod-001", alias: "ABC Kecap Manis", sku: "IT00605_N", unit: "gallon", quantity: 3, sellPrice: 201500 },
      { id: "di-009", productId: "prod-002", alias: "ABC Saus Sambal", sku: "IT00590_N", unit: "gallon", quantity: 2, sellPrice: 188500 },
    ],
  },
];

export function getDOTotal(order: DeliveryOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity * item.sellPrice, 0);
}

export function getDOTotalQty(order: DeliveryOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

// ---- Stock Opname Types & Mock Data ----

export type OpnameStatus = "Dalam Proses" | "Menunggu Approval" | "Disetujui" | "Ditolak";

export interface OpnameItem {
  id: string;
  productId: string;
  alias: string;
  sku: string;
  unit: string;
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
      { id: "oi-a1", productId: "prod-006", alias: "Bawang Bombay", sku: "IT01038", unit: "kg", systemStock: 22, physicalStock: 22 },
      { id: "oi-a2", productId: "prod-008", alias: "Bawang Putih Kupas", sku: "IT00981", unit: "kg", systemStock: 18, physicalStock: 17 },
      { id: "oi-a3", productId: "prod-015", alias: "Aqua Galon 19 L", sku: "IT01060_N", unit: "gallon", systemStock: 40, physicalStock: 40 },
    ],
  },
  {
    id: "opn-002",
    sessionNumber: "OPN-2024-W21",
    status: "Menunggu Approval",
    createdAt: "2024-05-20",
    completedAt: "2024-05-20",
    notes: "Ada selisih di beberapa item",
    items: [
      { id: "oi-b1", productId: "prod-009", alias: "Baby Buncis", sku: "IT00959", unit: "kg", systemStock: 5, physicalStock: 4 },
      { id: "oi-b2", productId: "prod-010", alias: "Bayam", sku: "IT00802", unit: "kg", systemStock: 0, physicalStock: 0 },
      { id: "oi-b3", productId: "prod-012", alias: "Bawang Merah Goreng", sku: "IT00438", unit: "kg", systemStock: 3, physicalStock: 2 },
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
