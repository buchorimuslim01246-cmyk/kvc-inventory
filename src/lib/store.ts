import { useSyncExternalStore, useCallback } from "react";
import { mockProducts, mockSuppliers, mockCustomers, mockInboundOrders, mockDeliveryOrders, mockOpnameSessions } from "./mock-data";
import { mockReturns } from "./return-data";
import { mockTransfers, mockAdjustments } from "./transfer-data";
import { mockWarehouses } from "./warehouse-data";
import type { Product, Supplier, Customer, InboundOrder, DeliveryOrder, OpnameSession, ReturnOrder, ProductCategory, ProductUnit } from "./types";

// ---- Generic localStorage store with event-based reactivity ----

type StoreKey = "products" | "suppliers" | "customers" | "inboundOrders" | "deliveryOrders" | "opnameSessions" | "returns" | "transfers" | "adjustments" | "warehouses" | "productCategories" | "productUnits";

const STORAGE_PREFIX = "kvc_";

const seeds: Record<StoreKey, unknown[]> = {
  products: mockProducts,
  suppliers: mockSuppliers,
  customers: mockCustomers,
  inboundOrders: mockInboundOrders,
  deliveryOrders: mockDeliveryOrders,
  opnameSessions: mockOpnameSessions,
  returns: mockReturns,
  transfers: mockTransfers,
  adjustments: mockAdjustments,
  warehouses: mockWarehouses,
  productCategories: [
    { id: "cat-1", name: "Vegetable", createdAt: "2024-01-01" },
    { id: "cat-2", name: "Fruit", createdAt: "2024-01-01" },
    { id: "cat-3", name: "Leaves", createdAt: "2024-01-01" },
    { id: "cat-4", name: "Dry Goods", createdAt: "2024-01-01" },
    { id: "cat-5", name: "Seasoning", createdAt: "2024-01-01" },
    { id: "cat-6", name: "Dairy", createdAt: "2024-01-01" },
    { id: "cat-7", name: "Meat", createdAt: "2024-01-01" },
    { id: "cat-8", name: "Seafood", createdAt: "2024-01-01" },
    { id: "cat-9", name: "Beverage", createdAt: "2024-01-01" },
    { id: "cat-10", name: "Other", createdAt: "2024-01-01" },
  ],
  productUnits: [
    { id: "unit-1", name: "kg", createdAt: "2024-01-01" },
    { id: "unit-2", name: "pack", createdAt: "2024-01-01" },
    { id: "unit-3", name: "pcs", createdAt: "2024-01-01" },
    { id: "unit-4", name: "gallon", createdAt: "2024-01-01" },
    { id: "unit-5", name: "btl", createdAt: "2024-01-01" },
    { id: "unit-6", name: "tin", createdAt: "2024-01-01" },
    { id: "unit-7", name: "dus", createdAt: "2024-01-01" },
    { id: "unit-8", name: "ctn", createdAt: "2024-01-01" },
  ],
};

// In-memory cache to avoid repeated JSON.parse
const cache = new Map<StoreKey, unknown[]>();
const listeners = new Map<StoreKey, Set<() => void>>();

function getKey(key: StoreKey): string {
  return STORAGE_PREFIX + key;
}

function getListeners(key: StoreKey): Set<() => void> {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  return set;
}

function notify(key: StoreKey) {
  getListeners(key).forEach((fn) => fn());
}

function read<T>(key: StoreKey): T[] {
  if (cache.has(key)) return cache.get(key) as T[];

  const raw = localStorage.getItem(getKey(key));
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as T[];
      cache.set(key, parsed);
      return parsed;
    } catch {
      // fall through to seed
    }
  }

  // Seed from mock data
  const seed = seeds[key] as T[];
  cache.set(key, seed);
  localStorage.setItem(getKey(key), JSON.stringify(seed));
  return seed;
}

function write<T>(key: StoreKey, data: T[]) {
  cache.set(key, data);
  localStorage.setItem(getKey(key), JSON.stringify(data));
  notify(key);
}

// ---- Reset all data ----
// NOTE: "Reset" sekarang mengosongkan seluruh data (bukan kembali ke seed),
// supaya aplikasi tidak pernah kembali memakai mock/seeding setelah reset.
export function resetAllToSeed() {
  const allKeys = Object.keys(seeds) as StoreKey[];
  allKeys.forEach((key) => {
    const empty: unknown[] = [];
    cache.set(key, empty);
    localStorage.setItem(getKey(key), JSON.stringify(empty));
    notify(key);
  });
}


// ---- React hook ----

export function useStore<T>(key: StoreKey): [T[], (updater: T[] | ((prev: T[]) => T[])) => void] {
  const subscribe = useCallback(
    (cb: () => void) => {
      const set = getListeners(key);
      set.add(cb);
      return () => { set.delete(cb); };
    },
    [key]
  );

  const getSnapshot = useCallback(() => {
    return read<T>(key);
  }, [key]);

  const data = useSyncExternalStore(subscribe, getSnapshot);

  const setData = useCallback(
    (updater: T[] | ((prev: T[]) => T[])) => {
      const current = read<T>(key);
      const next = typeof updater === "function" ? (updater as (prev: T[]) => T[])(current) : updater;
      write(key, next);
    },
    [key]
  );

  return [data, setData];
}

// ---- Typed convenience hooks ----

export function useProducts() { return useStore<Product>("products"); }
export function useSuppliers() { return useStore<Supplier>("suppliers"); }
export function useCustomers() { return useStore<Customer>("customers"); }
export function useInboundOrders() { return useStore<InboundOrder>("inboundOrders"); }
export function useDeliveryOrders() { return useStore<DeliveryOrder>("deliveryOrders"); }
export function useOpnameSessions() { return useStore<OpnameSession>("opnameSessions"); }
export function useReturns() { return useStore<ReturnOrder>("returns"); }
export function useTransfers() { return useStore<any>("transfers"); }
export function useAdjustments() { return useStore<any>("adjustments"); }
export function useWarehouses() { return useStore<any>("warehouses"); }
export function useProductCategories() { return useStore<ProductCategory>("productCategories"); }
export function useProductUnits() { return useStore<ProductUnit>("productUnits"); }

// ---- Read-only (non-hook) getters for use outside React ----

export function getProducts() { return read<Product>("products"); }
export function getSuppliers() { return read<Supplier>("suppliers"); }
export function getCustomers() { return read<Customer>("customers"); }
export function getInboundOrders() { return read<InboundOrder>("inboundOrders"); }
export function getDeliveryOrders() { return read<DeliveryOrder>("deliveryOrders"); }
export function getOpnameSessions() { return read<OpnameSession>("opnameSessions"); }
export function getReturns() { return read<ReturnOrder>("returns"); }
export function getTransfers() { return read<any>("transfers"); }
export function getAdjustments() { return read<any>("adjustments"); }
export function getWarehouses() { return read<any>("warehouses"); }
export function getProductCategories() { return read<ProductCategory>("productCategories"); }
export function getProductUnits() { return read<ProductUnit>("productUnits"); }