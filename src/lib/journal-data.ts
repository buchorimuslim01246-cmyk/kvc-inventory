import { mockInboundOrders, mockDeliveryOrders, mockOpnameSessions } from "./mock-data";
import { mockReturns } from "./return-data";
import { mockTransfers, mockAdjustments } from "./transfer-data";

export type JournalType = "Inbound" | "Outbound (DO)" | "Retur Supplier" | "Retur Customer" | "Transfer Masuk" | "Transfer Keluar" | "Adjustment" | "Stock Opname";

export interface JournalEntry {
  id: string;
  date: string;
  type: JournalType;
  referenceNumber: string;
  contactName: string;
  productId: string;
  productAlias: string;
  sku: string;
  unit: string;
  qtyIn: number;
  qtyOut: number;
}

export function generateJournal(): JournalEntry[] {
  const entries: JournalEntry[] = [];

  // Inbound orders (received)
  mockInboundOrders
    .filter((o) => o.status === "Received")
    .forEach((o) => {
      o.items.forEach((item) => {
        entries.push({
          id: `j-inb-${item.id}`,
          date: o.receivedAt || o.createdAt,
          type: "Inbound",
          referenceNumber: o.orderNumber,
          contactName: o.supplierName,
          productId: item.productId,
          productAlias: item.alias,
          sku: item.sku,
          unit: item.unit,
          qtyIn: item.quantity,
          qtyOut: 0,
        });
      });
    });

  // DO (delivered)
  mockDeliveryOrders
    .filter((o) => o.status === "Diterima" || o.status === "Dikirim")
    .forEach((o) => {
      o.items.forEach((item) => {
        entries.push({
          id: `j-do-${item.id}`,
          date: o.deliveredAt || o.createdAt,
          type: "Outbound (DO)",
          referenceNumber: o.doNumber,
          contactName: o.customerName,
          productId: item.productId,
          productAlias: item.alias,
          sku: item.sku,
          unit: item.unit,
          qtyIn: 0,
          qtyOut: item.quantity,
        });
      });
    });

  // Returns
  mockReturns
    .filter((r) => r.status === "Selesai" || r.status === "Diproses")
    .forEach((r) => {
      r.items.forEach((item) => {
        const isSupplier = r.type === "Supplier";
        entries.push({
          id: `j-ret-${item.id}`,
          date: r.completedAt || r.createdAt,
          type: isSupplier ? "Retur Supplier" : "Retur Customer",
          referenceNumber: r.returnNumber,
          contactName: r.contactName,
          productId: item.productId,
          productAlias: item.alias,
          sku: item.sku,
          unit: item.unit,
          qtyIn: isSupplier ? 0 : item.quantity,
          qtyOut: isSupplier ? item.quantity : 0,
        });
      });
    });

  // Transfers
  mockTransfers
    .filter((t) => t.status === "Diterima" || t.status === "Dalam Pengiriman")
    .forEach((t) => {
      t.items.forEach((item) => {
        entries.push({
          id: `j-tf-out-${item.id}`,
          date: t.createdAt,
          type: "Transfer Keluar",
          referenceNumber: t.transferNumber,
          contactName: `${t.fromWarehouseName} → ${t.toWarehouseName}`,
          productId: item.productId,
          productAlias: item.alias,
          sku: item.sku,
          unit: item.unit,
          qtyIn: 0,
          qtyOut: item.quantity,
        });
        entries.push({
          id: `j-tf-in-${item.id}`,
          date: t.completedAt || t.createdAt,
          type: "Transfer Masuk",
          referenceNumber: t.transferNumber,
          contactName: `${t.fromWarehouseName} → ${t.toWarehouseName}`,
          productId: item.productId,
          productAlias: item.alias,
          sku: item.sku,
          unit: item.unit,
          qtyIn: item.quantity,
          qtyOut: 0,
        });
      });
    });

  // Adjustments
  mockAdjustments.forEach((a) => {
    a.items.forEach((item) => {
      const isAdd = a.type === "Penambahan";
      entries.push({
        id: `j-adj-${item.id}`,
        date: a.createdAt,
        type: "Adjustment",
        referenceNumber: a.adjustmentNumber,
        contactName: a.warehouseName,
        productId: item.productId,
        productAlias: item.alias,
        sku: item.sku,
        unit: item.unit,
        qtyIn: isAdd ? item.quantity : 0,
        qtyOut: isAdd ? 0 : item.quantity,
      });
    });
  });

  // Stock Opname (approved sessions with discrepancies)
  mockOpnameSessions
    .filter((s) => s.status === "Disetujui")
    .forEach((s) => {
      s.items.forEach((item) => {
        if (item.physicalStock !== null && item.physicalStock !== item.systemStock) {
          const diff = item.physicalStock - item.systemStock;
          entries.push({
            id: `j-opn-${item.id}`,
            date: s.approvedAt || s.completedAt || s.createdAt,
            type: "Stock Opname",
            referenceNumber: s.sessionNumber,
            contactName: `Sistem: ${item.systemStock} → Fisik: ${item.physicalStock}`,
            productId: item.productId,
            productAlias: item.alias,
            sku: item.sku,
            unit: item.unit,
            qtyIn: diff > 0 ? diff : 0,
            qtyOut: diff < 0 ? Math.abs(diff) : 0,
          });
        }
      });
    });

  return entries.sort((a, b) => b.date.localeCompare(a.date));
}
