export type TransferStatus = "Draft" | "Dalam Pengiriman" | "Diterima" | "Dibatalkan";
export type AdjustmentType = "Penambahan" | "Pengurangan" | "Isolasi";

export interface TransferItem {
  id: string;
  productId: string;
  alias: string;
  sku: string;
  unit: string;
  quantity: number;
}

export interface StockTransfer {
  id: string;
  transferNumber: string;
  fromWarehouseId: string;
  fromWarehouseName: string;
  toWarehouseId: string;
  toWarehouseName: string;
  status: TransferStatus;
  items: TransferItem[];
  notes: string;
  createdAt: string;
  completedAt?: string;
}

export interface AdjustmentItem {
  id: string;
  productId: string;
  alias: string;
  sku: string;
  unit: string;
  quantity: number;
  reason: string;
}

export interface StockAdjustment {
  id: string;
  adjustmentNumber: string;
  warehouseId: string;
  warehouseName: string;
  type: AdjustmentType;
  items: AdjustmentItem[];
  notes: string;
  createdAt: string;
  approvedAt?: string;
}

export const mockTransfers: StockTransfer[] = [
  {
    id: "tf-001",
    transferNumber: "TF-2024-001",
    fromWarehouseId: "wh-001",
    fromWarehouseName: "Gudang Utama Tangerang",
    toWarehouseId: "wh-002",
    toWarehouseName: "Gudang Transit Jakarta",
    status: "Diterima",
    createdAt: "2024-05-15",
    completedAt: "2024-05-16",
    notes: "Transfer stok mingguan ke gudang transit Jakarta",
    items: [
      { id: "ti-001", productId: "prod-005", alias: "Apel Fuji Import", sku: "IT00695", unit: "kg", quantity: 20 },
      { id: "ti-002", productId: "prod-006", alias: "Bawang Bombay", sku: "IT01038", unit: "kg", quantity: 10 },
    ],
  },
  {
    id: "tf-002",
    transferNumber: "TF-2024-002",
    fromWarehouseId: "wh-001",
    fromWarehouseName: "Gudang Utama Tangerang",
    toWarehouseId: "wh-003",
    toWarehouseName: "Gudang Retur",
    status: "Draft",
    createdAt: "2026-02-20",
    notes: "Pindah barang retur ke gudang retur",
    items: [
      { id: "ti-003", productId: "prod-004", alias: "Alpukat Matang", sku: "IT00699", unit: "kg", quantity: 5 },
    ],
  },
];

export const mockAdjustments: StockAdjustment[] = [
  {
    id: "adj-001",
    adjustmentNumber: "ADJ-2024-001",
    warehouseId: "wh-001",
    warehouseName: "Gudang Utama Tangerang",
    type: "Pengurangan",
    createdAt: "2024-05-18",
    approvedAt: "2024-05-18",
    notes: "Barang expired — buah rusak",
    items: [
      { id: "ai-001", productId: "prod-010", alias: "Bayam", sku: "IT00802", unit: "kg", quantity: 3, reason: "Layu/rusak" },
    ],
  },
  {
    id: "adj-002",
    adjustmentNumber: "ADJ-2024-002",
    warehouseId: "wh-001",
    warehouseName: "Gudang Utama Tangerang",
    type: "Penambahan",
    createdAt: "2026-02-22",
    notes: "Koreksi stok setelah opname",
    items: [
      { id: "ai-002", productId: "prod-015", alias: "Aqua Galon 19 L", sku: "IT01060_N", unit: "gallon", quantity: 2, reason: "Selisih stok opname" },
    ],
  },
];

export function getTransferTotalQty(transfer: StockTransfer): number {
  return transfer.items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getAdjustmentTotalQty(adj: StockAdjustment): number {
  return adj.items.reduce((sum, item) => sum + item.quantity, 0);
}
