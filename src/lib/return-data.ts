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

export const mockReturns: ReturnOrder[] = [
  {
    id: "ret-001",
    returnNumber: "RTN-2024-001",
    type: "Supplier",
    referenceNumber: "INB-2024-001",
    contactId: "sup-001",
    contactName: "CV Segar Abadi",
    status: "Selesai",
    reason: "Barang rusak saat pengiriman",
    createdAt: "2024-05-12",
    completedAt: "2024-05-14",
    items: [
      { id: "ri-001", productId: "prod-009", alias: "Baby Buncis", sku: "IT00959", unit: "kg", quantity: 2, unitPrice: 28000 },
    ],
  },
  {
    id: "ret-002",
    returnNumber: "RTN-2024-002",
    type: "Customer",
    referenceNumber: "DO-2024-001",
    contactId: "cust-001",
    contactName: "RSPI Bintaro",
    status: "Draft",
    reason: "Kualitas buah tidak sesuai standar",
    createdAt: "2026-02-09",
    items: [
      { id: "ri-002", productId: "prod-004", alias: "Alpukat Matang", sku: "IT00699", unit: "kg", quantity: 1, unitPrice: 29000 },
    ],
  },
];

export function getReturnTotal(order: ReturnOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function getReturnTotalQty(order: ReturnOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}
