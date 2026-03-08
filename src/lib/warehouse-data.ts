export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address: string;
  type: "Utama" | "Transit" | "Retur" | "Isolasi";
  notes: string;
  createdAt: string;
}

export const mockWarehouses: Warehouse[] = [
  { id: "wh-001", name: "Gudang Utama Tangerang", code: "WH-TNG", address: "Jl. Industri Raya No. 88, Tangerang", type: "Utama", notes: "Gudang utama penyimpanan semua produk", createdAt: "2024-01-01" },
  { id: "wh-002", name: "Gudang Transit Jakarta", code: "WH-JKT", address: "Jl. Raya Cilandak KKO No. 12, Jakarta Selatan", type: "Transit", notes: "Gudang transit untuk pengiriman area Jakarta", createdAt: "2024-02-01" },
  { id: "wh-003", name: "Gudang Retur", code: "WH-RTN", address: "Jl. Industri Raya No. 88B, Tangerang", type: "Retur", notes: "Gudang penyimpanan barang retur", createdAt: "2024-03-01" },
];

export function getWarehouseById(id: string): Warehouse | undefined {
  return mockWarehouses.find((w) => w.id === id);
}
