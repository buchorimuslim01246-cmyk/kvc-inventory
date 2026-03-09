// Calculation and formatting utilities

import type { Product, DeliveryOrder, InboundOrder, ReturnOrder, OpnameSession } from "./types";

// Currency formatting
export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Product calculations
export const getMargin = (product: Product): number => {
  if (product.buyPrice === 0) return 0;
  return ((product.sellPrice - product.buyPrice) / product.buyPrice) * 100;
};

export const getStockValue = (products: Product[]): number => {
  return products.reduce((sum, p) => sum + p.stockBalance * p.buyPrice, 0);
};

export const getLowStockProducts = (products: Product[]): Product[] => {
  return products.filter(p => p.stockBalance === 0 || (p.stockBalance > 0 && p.stockBalance <= 5));
};

// Delivery Order calculations
export const getDOTotal = (order: DeliveryOrder): number => {
  return order.items.reduce((sum, item) => sum + item.quantity * item.sellPrice, 0);
};

export const getDOTotalQty = (order: DeliveryOrder): number => {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
};

// Inbound Order calculations  
export const getInboundTotal = (order: InboundOrder): number => {
  return order.items.reduce((sum, item) => sum + item.quantity * item.buyPrice, 0);
};

export const getInboundTotalQty = (order: InboundOrder): number => {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
};

// Return Order calculations
export const getReturnTotal = (order: ReturnOrder): number => {
  return order.items.reduce((sum, item) => sum + item.quantity * item.sellPrice, 0);
};

export const getReturnTotalQty = (order: ReturnOrder): number => {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
};

// Opname calculations
export const getOpnameVarianceCount = (session: OpnameSession): number => {
  return session.items.filter(item => item.difference !== 0).length;
};

export const getOpnameTotalVariance = (session: OpnameSession): number => {
  return session.items.reduce((sum, item) => sum + Math.abs(item.difference), 0);
};