// Core application types — canonical source of truth
// mock-data.ts provides seed data only; all type imports should come from here.

// ---- Product Categories & Units Management ----

export interface ProductCategory {
  id: string;
  name: string;
  createdAt: string;
}

export interface ProductUnit {
  id: string;
  name: string;
  createdAt: string;
}

// ---- Product ----

export type ProductCategory_Legacy = "Vegetable" | "Fruit" | "Leaves" | "Dry Goods" | "Seasoning" | "Dairy" | "Meat" | "Seafood" | "Beverage" | "Packaging" | "Cleaning" | "Ready to Eat" | "Other";

export const PRODUCT_CATEGORIES: ProductCategory_Legacy[] = [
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
  category: string; // Changed from ProductCategory_Legacy to string
  unit: string;
  buyPrice: number;
  sellPrice: number;
  stockBalance: number;
  createdAt: string;
}

// ---- Supplier ----

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  address: string;
  notes: string;
  createdAt: string;
}

// ---- Customer ----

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

// ---- Inbound ----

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

// ---- Delivery Order ----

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

// ---- Stock Opname ----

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

// ---- Returns (matches return-data.ts) ----

export type ReturnType = "Supplier" | "Customer";
export type ReturnStatus = "Draft" | "Diproses" | "Selesai" | "Dibatalkan";

export interface ReturnItem {
  id: string;
  productId: string;
  alias: string;
  sku: string;
  unit: string;
  quantity: number;
  unitPrice: number;
}

export interface ReturnOrder {
  id: string;
  returnNumber: string;
  type: ReturnType;
  referenceNumber: string;
  contactId: string;
  contactName: string;
  status: ReturnStatus;
  reason: string;
  items: ReturnItem[];
  createdAt: string;
  completedAt?: string;
}