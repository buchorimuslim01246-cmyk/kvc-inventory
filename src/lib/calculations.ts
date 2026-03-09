// Calculation and formatting utilities — no mock-data dependency

import type { Product, DeliveryOrder, InboundOrder, ReturnOrder, OpnameSession, OpnameItem } from "./types";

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

export function getDOTotal(order: DeliveryOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity * item.sellPrice, 0);
}

export function getDOTotalQty(order: DeliveryOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getInboundTotal(order: InboundOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
}

export function getInboundTotalQty(order: InboundOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getReturnTotal(order: ReturnOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function getReturnTotalQty(order: ReturnOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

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