// Core application types - no dependencies on mock data

export interface Product {
  id: string;
  sku: string;
  alias: string;
  name: string;
  itemName: string; // for compatibility
  unit: string;
  category: string;
  buyPrice: number;
  sellPrice: number;
  stockBalance: number;
  minStock: number;
  maxStock: number;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  alias: string;
  pic: string;
  phone: string;
  address: string;
  notes: string; // for compatibility
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: string;
}

export interface DOItem {
  id: string;
  sku: string;
  alias: string;
  unit: string;
  quantity: number;
  sellPrice: number;
  productId: string; // for compatibility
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

export interface InboundItem {
  id: string;
  sku: string;
  alias: string;
  unit: string;
  quantity: number;
  buyPrice: number;
}

export interface InboundOrder {
  id: string;
  inboundNumber: string;
  orderNumber: string; // for compatibility  
  supplierId: string;
  supplierName: string;
  status: InboundStatus;
  items: InboundItem[];
  notes: string;
  createdAt: string;
  receivedAt?: string;
}

export interface OpnameItem {
  id: string;
  sku: string;
  alias: string;
  unit: string;
  systemStock: number;
  actualStock: number;
  difference: number;
}

export interface OpnameSession {
  id: string;
  sessionNumber: string;
  status: OpnameStatus;
  items: OpnameItem[];
  notes: string;
  createdAt: string;
  completedAt?: string;
}

export interface ReturnItem {
  id: string;
  sku: string;
  alias: string;
  unit: string;
  quantity: number;
  sellPrice: number;
  reason: string;
}

export interface ReturnOrder {
  id: string;
  returnNumber: string;
  customerId: string;
  customerName: string;
  status: ReturnStatus;
  items: ReturnItem[];
  notes: string;
  createdAt: string;
  processedAt?: string;
}

// Status types
export type DOStatus = "Draft" | "Menunggu Approval" | "Approved" | "Dikirim" | "Diterima" | "Dibatalkan";
export type InboundStatus = "Draft" | "Menunggu Konfirmasi" | "Dikonfirmasi" | "Diterima" | "Received" | "Dibatalkan" | "Cancelled";
export type OpnameStatus = "Draft" | "Berlangsung" | "Selesai" | "Dibatalkan";
export type ReturnStatus = "Draft" | "Diproses" | "Diterima" | "Ditolak" | "Selesai" | "Dibatalkan";

// Constants
export const PRODUCT_CATEGORIES = [
  "Makanan & Minuman",
  "Kebutuhan Pokok",
  "Produk Segar",
  "Frozen Food",
  "Produk Kering",
  "Bumbu & Rempah",
  "Snack & Cemilan",
  "Peralatan Dapur",
  "Pembersih",
  "Lainnya"
] as const;

export const UNITS = [
  "pcs", "box", "karton", "kg", "gram", "liter", "ml", 
  "pack", "lusin", "meter", "roll", "botol", "kaleng", "sachet"
] as const;