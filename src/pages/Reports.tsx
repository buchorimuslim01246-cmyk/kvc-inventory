import React, { useState, useMemo } from "react";
import { format } from "date-fns";
import AppLayout from "@/components/layout/AppLayout";
import { formatRupiah } from "@/lib/calculations";
import type { DeliveryOrder } from "@/lib/types";
import { useProducts, useDeliveryOrders } from "@/lib/store";
import { generateJournal } from "@/lib/journal-data";
import { Search, FileBarChart, ArrowDownUp, Package, TrendingUp, TrendingDown, Users, ChevronDown, ChevronRight, Printer, ClipboardList, CalendarIcon, X, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const journalTypeColors: Record<string, string> = {
  Inbound: "bg-success/10 text-success",
  "Outbound (DO)": "bg-blue-500/10 text-blue-600",
  "Retur Supplier": "bg-warning/10 text-warning",
  "Retur Customer": "bg-primary/10 text-primary",
  "Transfer Masuk": "bg-success/10 text-success",
  "Transfer Keluar": "bg-destructive/10 text-destructive",
  Adjustment: "bg-muted text-muted-foreground",
  "Stock Opname": "bg-purple-500/10 text-purple-600",
};

const MONTHS = [
  { value: "01", label: "Januari" }, { value: "02", label: "Februari" }, { value: "03", label: "Maret" },
  { value: "04", label: "April" }, { value: "05", label: "Mei" }, { value: "06", label: "Juni" },
  { value: "07", label: "Juli" }, { value: "08", label: "Agustus" }, { value: "09", label: "September" },
  { value: "10", label: "Oktober" }, { value: "11", label: "November" }, { value: "12", label: "Desember" },
];

const fmtIDR = (n: number) => new Intl.NumberFormat("id-ID").format(n);

interface CustomerRekapRow {
  customerId: string;
  customerName: string;
  doCount: number;
  totalQty: number;
  totalValue: number;
  items: { alias: string; unit: string; totalQty: number; totalValue: number }[];
}

function handlePrintRekapDO(rekapData: CustomerRekapRow[], month: string, year: string) {
  const monthLabel = MONTHS.find((m) => m.value === month)?.label ?? month;
  const win = window.open("", "_blank");
  if (!win) return;

  const customerRows = rekapData.map((row) => {
    const itemRows = row.items.map((item) =>
      `<tr class="item-row">
        <td></td>
        <td class="pl">${item.alias}</td>
        <td class="text-center">${item.unit}</td>
        <td class="text-right">${item.totalQty}</td>
        <td class="text-right">${fmtIDR(item.totalValue)}</td>
      </tr>`
    ).join("");
    return `
      <tr class="customer-row">
        <td></td>
        <td><strong>${row.customerName}</strong></td>
        <td class="text-center">${row.doCount}</td>
        <td class="text-right"><strong>${row.totalQty}</strong></td>
        <td class="text-right"><strong>Rp ${fmtIDR(row.totalValue)}</strong></td>
      </tr>
      ${itemRows}
    `;
  }).join("");

  const grandQty = rekapData.reduce((s, r) => s + r.totalQty, 0);
  const grandValue = rekapData.reduce((s, r) => s + r.totalValue, 0);
  const grandDO = rekapData.reduce((s, r) => s + r.doCount, 0);

  win.document.write(`<html><head><title>Rekap DO ${monthLabel} ${year}</title>
    <style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body { font-family:'Segoe UI',Arial,sans-serif; padding:40px; color:#1a1a1a; font-size:13px; }
      .header { text-align:center; margin-bottom:30px; border-bottom:2px solid #1a1a1a; padding-bottom:15px; }
      .header h1 { font-size:20px; font-weight:700; letter-spacing:1px; }
      .header p { font-size:12px; color:#666; margin-top:4px; }
      table { width:100%; border-collapse:collapse; margin-bottom:20px; }
      th { background:#f5f5f5; text-align:left; padding:8px 10px; font-size:11px; text-transform:uppercase; color:#666; border-bottom:2px solid #ddd; }
      td { padding:6px 10px; border-bottom:1px solid #eee; }
      .text-right { text-align:right; }
      .text-center { text-align:center; }
      .customer-row { background:#f9f9f9; }
      .item-row td { font-size:12px; color:#555; }
      .pl { padding-left:24px; }
      .total-row { background:#eee; font-weight:700; }
      .summary { display:flex; gap:30px; margin-bottom:25px; }
      .summary-box { background:#f5f5f5; padding:12px 20px; border-radius:6px; }
      .summary-box .label { font-size:11px; color:#888; text-transform:uppercase; }
      .summary-box .value { font-size:18px; font-weight:700; margin-top:2px; }
      @media print { body { padding:20px; } }
    </style></head><body>
    <div class="header">
      <h1>REKAP DELIVERY ORDER</h1>
      <p>Periode: ${monthLabel} ${year}</p>
    </div>
    <div class="summary">
      <div class="summary-box"><div class="label">Total DO</div><div class="value">${grandDO}</div></div>
      <div class="summary-box"><div class="label">Total Unit</div><div class="value">${grandQty}</div></div>
      <div class="summary-box"><div class="label">Total Nilai</div><div class="value">Rp ${fmtIDR(grandValue)}</div></div>
    </div>
    <table>
      <thead><tr>
        <th style="width:30px"></th>
        <th>Customer / Item</th>
        <th class="text-center">DO / Unit</th>
        <th class="text-right">Qty</th>
        <th class="text-right">Nilai</th>
      </tr></thead>
      <tbody>
        ${customerRows}
        <tr class="total-row">
          <td></td>
          <td>GRAND TOTAL</td>
          <td class="text-center">${grandDO}</td>
          <td class="text-right">${grandQty}</td>
          <td class="text-right">Rp ${fmtIDR(grandValue)}</td>
        </tr>
      </tbody>
    </table>
  </body></html>`);
  win.document.close();
  win.print();
}

function RekapDOBulanan({
  month, year, onMonthChange, onYearChange, expandedCustomer, onToggleCustomer, deliveryOrders,
}: {
  month: string; year: string; onMonthChange: (v: string) => void; onYearChange: (v: string) => void;
  expandedCustomer: string | null; onToggleCustomer: (id: string) => void; deliveryOrders: DeliveryOrder[];
}) {
  const rekapData = useMemo(() => {
    const filtered = deliveryOrders.filter((d) => {
      const [y, m] = d.createdAt.split("-");
      return y === year && m === month && d.status !== "Dibatalkan";
    });

    const byCustomer = new Map<string, { orders: DeliveryOrder[] }>();
    filtered.forEach((d) => {
      const existing = byCustomer.get(d.customerId);
      if (existing) existing.orders.push(d);
      else byCustomer.set(d.customerId, { orders: [d] });
    });

    const rows: CustomerRekapRow[] = [];
    byCustomer.forEach((val, custId) => {
      const itemMap = new Map<string, { alias: string; unit: string; totalQty: number; totalValue: number }>();
      let totalQty = 0;
      let totalValue = 0;

      val.orders.forEach((order) => {
        order.items.forEach((item) => {
          totalQty += item.quantity;
          totalValue += item.quantity * item.sellPrice;
          const existing = itemMap.get(item.productId);
          if (existing) {
            existing.totalQty += item.quantity;
            existing.totalValue += item.quantity * item.sellPrice;
          } else {
            itemMap.set(item.productId, {
              alias: item.alias, unit: item.unit,
              totalQty: item.quantity, totalValue: item.quantity * item.sellPrice,
            });
          }
        });
      });

      rows.push({
        customerId: custId,
        customerName: val.orders[0].customerName,
        doCount: val.orders.length,
        totalQty, totalValue,
        items: Array.from(itemMap.values()).sort((a, b) => b.totalValue - a.totalValue),
      });
    });

    return rows.sort((a, b) => b.totalValue - a.totalValue);
  }, [month, year]);

  const grandTotalQty = rekapData.reduce((s, r) => s + r.totalQty, 0);
  const grandTotalValue = rekapData.reduce((s, r) => s + r.totalValue, 0);
  const grandDOCount = rekapData.reduce((s, r) => s + r.doCount, 0);

  const years = Array.from(new Set(deliveryOrders.map((d) => d.createdAt.split("-")[0]))).sort().reverse();
  if (!years.includes(year)) years.unshift(year);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Select value={month} onValueChange={onMonthChange}>
            <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {MONTHS.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={year} onValueChange={onYearChange}>
            <SelectTrigger className="w-[100px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {years.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {rekapData.length > 0 && (
          <Button variant="outline" onClick={() => handlePrintRekapDO(rekapData, month, year)} className="gap-1.5">
            <Printer className="h-4 w-4" /> Cetak Rekap
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <p className="text-sm text-muted-foreground">Total DO</p>
          <p className="text-xl font-bold text-foreground">{grandDOCount}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-muted-foreground">Total Unit</p>
          <p className="text-xl font-bold text-foreground">{grandTotalQty}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-muted-foreground">Total Nilai</p>
          <p className="text-xl font-bold text-primary">{formatRupiah(grandTotalValue)}</p>
        </div>
      </div>

      {rekapData.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Tidak ada DO untuk periode ini</p>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground w-8"></th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Customer</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">Jumlah DO</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Total Unit</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Total Nilai</th>
                </tr>
              </thead>
              <tbody>
                {rekapData.map((row) => {
                  const isExpanded = expandedCustomer === row.customerId;
                  return (
                    <React.Fragment key={row.customerId}>
                      <tr
                        className="border-b border-border/50 hover:bg-muted/20 cursor-pointer"
                        onClick={() => onToggleCustomer(row.customerId)}
                      >
                        <td className="py-3 px-4">
                          {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                        </td>
                        <td className="py-3 px-4 font-medium text-foreground">{row.customerName}</td>
                        <td className="py-3 px-4 text-center">{row.doCount}</td>
                        <td className="py-3 px-4 text-right font-semibold">{row.totalQty}</td>
                        <td className="py-3 px-4 text-right font-semibold text-primary">{formatRupiah(row.totalValue)}</td>
                      </tr>
                      {isExpanded && row.items.map((item, idx) => (
                        <tr key={`${row.customerId}-${idx}`} className="bg-muted/10 border-b border-border/30">
                          <td className="py-2 px-4"></td>
                          <td className="py-2 px-4 text-muted-foreground pl-8 text-xs">{item.alias}</td>
                          <td className="py-2 px-4 text-center text-xs text-muted-foreground">{item.unit}</td>
                          <td className="py-2 px-4 text-right text-xs">{item.totalQty}</td>
                          <td className="py-2 px-4 text-right text-xs text-muted-foreground">{formatRupiah(item.totalValue)}</td>
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-muted/30">
                  <td className="py-3 px-4"></td>
                  <td className="py-3 px-4 font-semibold text-foreground">Grand Total</td>
                  <td className="py-3 px-4 text-center font-bold">{grandDOCount}</td>
                  <td className="py-3 px-4 text-right font-bold">{grandTotalQty}</td>
                  <td className="py-3 px-4 text-right font-bold text-primary">{formatRupiah(grandTotalValue)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Reports() {
  const [tab, setTab] = useState("inventory");
  const [search, setSearch] = useState("");
  const [rekapMonth, setRekapMonth] = useState(() => String(new Date().getMonth() + 1).padStart(2, "0"));
  const [rekapYear, setRekapYear] = useState(() => String(new Date().getFullYear()));
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null);
  const [stockCardProduct, setStockCardProduct] = useState("");
  const [journalFrom, setJournalFrom] = useState<Date | undefined>(undefined);
  const [journalTo, setJournalTo] = useState<Date | undefined>(undefined);
  const [journalType, setJournalType] = useState("all");

  const [products] = useProducts();
  const [deliveryOrders] = useDeliveryOrders();

  const journal = useMemo(() => generateJournal(), []);

  const filteredProducts = products.filter(
    (p) => p.alias.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const filteredJournal = useMemo(() => {
    return journal.filter((j) => {
      const matchSearch =
        j.productAlias.toLowerCase().includes(search.toLowerCase()) ||
        j.referenceNumber.toLowerCase().includes(search.toLowerCase()) ||
        j.contactName.toLowerCase().includes(search.toLowerCase());
      if (!matchSearch) return false;
      if (journalType !== "all" && j.type !== journalType) return false;
      if (journalFrom) {
        const d = new Date(j.date + "T00:00:00");
        if (d < journalFrom) return false;
      }
      if (journalTo) {
        const d = new Date(j.date + "T00:00:00");
        if (d > journalTo) return false;
      }
      return true;
    });
  }, [journal, search, journalFrom, journalTo, journalType]);

  // Stock Card — filtered journal for selected product
  const stockCardEntries = useMemo(() => {
    if (!stockCardProduct) return [];
    return journal.filter((j) => j.productId === stockCardProduct);
  }, [journal, stockCardProduct]);

  const stockCardRunning = useMemo(() => {
    let balance = 0;
    // entries are sorted newest first, reverse for running balance
    const sorted = [...stockCardEntries].reverse();
    return sorted.map((entry) => {
      balance += entry.qtyIn - entry.qtyOut;
      return { ...entry, runningBalance: balance };
    }).reverse();
  }, [stockCardEntries]);

  const selectedProduct = products.find((p) => p.id === stockCardProduct);

  const totalStockValue = products.reduce((sum, p) => sum + p.stockBalance * p.buyPrice, 0);
  const totalIn = journal.reduce((sum, j) => sum + j.qtyIn, 0);
  const totalOut = journal.reduce((sum, j) => sum + j.qtyOut, 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="page-header">Laporan</h1>
          <p className="page-subheader mt-1">Inventory Query, Journal, Stock Card, Rekap DO</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="stat-card">
            <div className="flex items-center gap-2 text-muted-foreground text-sm"><Package className="h-4 w-4" />Total Produk</div>
            <p className="text-xl font-bold text-foreground mt-1">{products.length}</p>
          </div>
          <div className="stat-card">
            <div className="flex items-center gap-2 text-muted-foreground text-sm"><FileBarChart className="h-4 w-4" />Nilai Stok</div>
            <p className="text-xl font-bold text-primary mt-1">{formatRupiah(totalStockValue)}</p>
          </div>
          <div className="stat-card">
            <div className="flex items-center gap-2 text-success text-sm"><TrendingUp className="h-4 w-4" />Total Masuk</div>
            <p className="text-xl font-bold text-foreground mt-1">{totalIn} unit</p>
          </div>
          <div className="stat-card">
            <div className="flex items-center gap-2 text-destructive text-sm"><TrendingDown className="h-4 w-4" />Total Keluar</div>
            <p className="text-xl font-bold text-foreground mt-1">{totalOut} unit</p>
          </div>
        </div>

        <Tabs value={tab} onValueChange={(v) => { setTab(v); setSearch(""); }}>
          <TabsList>
            <TabsTrigger value="inventory" className="gap-1.5"><Package className="h-3.5 w-3.5" />Inventory Query</TabsTrigger>
            <TabsTrigger value="journal" className="gap-1.5"><ArrowDownUp className="h-3.5 w-3.5" />Journal In/Out</TabsTrigger>
            <TabsTrigger value="stock-card" className="gap-1.5"><ClipboardList className="h-3.5 w-3.5" />Stock Card</TabsTrigger>
            <TabsTrigger value="rekap-do" className="gap-1.5"><Users className="h-3.5 w-3.5" />Rekap DO</TabsTrigger>
          </TabsList>

          {/* ===== INVENTORY QUERY ===== */}
          <TabsContent value="inventory" className="mt-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="relative max-w-sm flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Cari produk..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
              </div>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => {
                const BOM = "\uFEFF";
                const headers = ["SKU","Alias","Kategori","Unit","Stok","Harga Beli","Nilai Stok"];
                const rows = filteredProducts.map(p => [
                  p.sku, p.alias, p.category, p.unit, p.stockBalance, p.buyPrice, p.stockBalance * p.buyPrice
                ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
                const csv = BOM + [headers.join(","), ...rows].join("\n");
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `Inventory_Query.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}>
                <Download className="h-3.5 w-3.5" /> Export CSV
              </Button>
            </div>
            <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">SKU</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Alias</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Kategori</th>
                      <th className="text-center py-3 px-4 font-medium text-muted-foreground">Unit</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">Stok</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">Harga Beli</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">Nilai Stok</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20">
                        <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{p.sku}</td>
                        <td className="py-3 px-4 font-medium text-foreground">{p.alias}</td>
                        <td className="py-3 px-4"><Badge variant="secondary" className="text-[10px]">{p.category}</Badge></td>
                        <td className="py-3 px-4 text-center text-muted-foreground">{p.unit}</td>
                        <td className="py-3 px-4 text-right">
                          {p.stockBalance === 0 ? (
                            <Badge variant="destructive" className="text-xs">Habis</Badge>
                          ) : p.stockBalance <= 5 ? (
                            <span className="font-semibold text-warning">{p.stockBalance}</span>
                          ) : (
                            <span className="font-semibold text-foreground">{p.stockBalance}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right text-muted-foreground">{formatRupiah(p.buyPrice)}</td>
                        <td className="py-3 px-4 text-right font-medium text-foreground">{formatRupiah(p.stockBalance * p.buyPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-muted/30">
                      <td colSpan={4} className="py-3 px-4 font-semibold text-foreground">Total</td>
                      <td className="py-3 px-4 text-right font-bold text-foreground">{filteredProducts.reduce((s, p) => s + p.stockBalance, 0)}</td>
                      <td className="py-3 px-4"></td>
                      <td className="py-3 px-4 text-right font-bold text-primary">{formatRupiah(filteredProducts.reduce((s, p) => s + p.stockBalance * p.buyPrice, 0))}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="journal" className="mt-4 space-y-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="relative max-w-xs flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Cari referensi, produk, kontak..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-[140px] justify-start text-left font-normal text-sm", !journalFrom && "text-muted-foreground")}>
                    <CalendarIcon className="h-3.5 w-3.5 mr-1.5" />
                    {journalFrom ? format(journalFrom, "dd/MM/yyyy") : "Dari"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={journalFrom} onSelect={setJournalFrom} initialFocus className={cn("p-3 pointer-events-auto")} />
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-[140px] justify-start text-left font-normal text-sm", !journalTo && "text-muted-foreground")}>
                    <CalendarIcon className="h-3.5 w-3.5 mr-1.5" />
                    {journalTo ? format(journalTo, "dd/MM/yyyy") : "Sampai"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={journalTo} onSelect={setJournalTo} initialFocus className={cn("p-3 pointer-events-auto")} />
                </PopoverContent>
              </Popover>

              <Select value={journalType} onValueChange={setJournalType}>
                <SelectTrigger className="w-[160px]"><SelectValue placeholder="Semua Tipe" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Tipe</SelectItem>
                  <SelectItem value="Inbound">Inbound</SelectItem>
                  <SelectItem value="Outbound (DO)">Outbound (DO)</SelectItem>
                  <SelectItem value="Retur Supplier">Retur Supplier</SelectItem>
                  <SelectItem value="Retur Customer">Retur Customer</SelectItem>
                  <SelectItem value="Transfer Masuk">Transfer Masuk</SelectItem>
                  <SelectItem value="Transfer Keluar">Transfer Keluar</SelectItem>
                  <SelectItem value="Adjustment">Adjustment</SelectItem>
                  <SelectItem value="Stock Opname">Stock Opname</SelectItem>
                </SelectContent>
              </Select>

              {(journalFrom || journalTo || journalType !== "all") && (
                <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground" onClick={() => { setJournalFrom(undefined); setJournalTo(undefined); setJournalType("all"); }}>
                  <X className="h-3 w-3" /> Reset
                </Button>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                Menampilkan {filteredJournal.length} entri
              </div>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => {
                const BOM = "\uFEFF";
                const headers = ["Tanggal","Tipe","Referensi","Kontak","Produk","SKU","Unit","IN","OUT"];
                const rows = filteredJournal.map(j => [
                  j.date, j.type, j.referenceNumber, j.contactName, j.productAlias, j.sku, j.unit,
                  j.qtyIn || "", j.qtyOut || ""
                ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
                const csv = BOM + [headers.join(","), ...rows].join("\n");
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                const fromStr = journalFrom ? format(journalFrom, "yyyyMMdd") : "";
                const toStr = journalTo ? format(journalTo, "yyyyMMdd") : "";
                const suffix = fromStr || toStr ? `_${fromStr}-${toStr}` : "";
                a.download = `Journal_InOut${suffix}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}>
                <Download className="h-3.5 w-3.5" /> Export CSV
              </Button>
            </div>
            <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Tanggal</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Tipe</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Referensi</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Kontak</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Produk</th>
                      <th className="text-right py-3 px-4 font-medium text-success">IN</th>
                      <th className="text-right py-3 px-4 font-medium text-destructive">OUT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJournal.map((j) => (
                      <tr key={j.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20">
                        <td className="py-3 px-4 text-muted-foreground text-xs">{j.date}</td>
                        <td className="py-3 px-4">
                          <Badge className={`text-[10px] border-0 ${journalTypeColors[j.type] || ""}`}>{j.type}</Badge>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{j.referenceNumber}</td>
                        <td className="py-3 px-4 text-sm text-foreground">{j.contactName}</td>
                        <td className="py-3 px-4 font-medium text-foreground">{j.productAlias}</td>
                        <td className="py-3 px-4 text-right font-semibold text-success">{j.qtyIn > 0 ? `+${j.qtyIn}` : ""}</td>
                        <td className="py-3 px-4 text-right font-semibold text-destructive">{j.qtyOut > 0 ? `-${j.qtyOut}` : ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* ===== STOCK CARD ===== */}
          <TabsContent value="stock-card" className="mt-4 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Select value={stockCardProduct} onValueChange={setStockCardProduct}>
                <SelectTrigger className="w-[280px]"><SelectValue placeholder="Pilih produk..." /></SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.alias} ({p.sku})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedProduct && (
                <div className="flex items-center gap-3 text-sm">
                  <Badge variant="secondary">{selectedProduct.category}</Badge>
                  <span className="text-muted-foreground">Stok saat ini: <strong className="text-foreground">{selectedProduct.stockBalance} {selectedProduct.unit}</strong></span>
                </div>
              )}
            </div>

            {!stockCardProduct ? (
              <div className="text-center py-12 text-muted-foreground">
                <ClipboardList className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">Pilih produk untuk melihat Stock Card</p>
              </div>
            ) : stockCardRunning.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ClipboardList className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">Belum ada riwayat pergerakan untuk produk ini</p>
              </div>
            ) : (
              <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                  <h2 className="font-semibold text-foreground">Stock Card — {selectedProduct?.alias}</h2>
                  <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => {
                    if (!selectedProduct) return;
                    const BOM = "\uFEFF";
                    const headers = ["Tanggal","Tipe","Referensi","Keterangan","IN","OUT","Saldo"];
                    const rows = stockCardRunning.map(e => [
                      e.date, e.type, e.referenceNumber, e.contactName,
                      e.qtyIn || "", e.qtyOut || "", e.runningBalance
                    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
                    const csv = BOM + [headers.join(","), ...rows].join("\n");
                    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `Stock_Card_${selectedProduct.alias.replace(/\s+/g, "_")}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}>
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5" onClick={() => {
                    if (!selectedProduct) return;
                    const win = window.open("", "_blank");
                    if (!win) return;
                    const rows = stockCardRunning.map((e) =>
                      `<tr>
                        <td>${e.date}</td>
                        <td>${e.type}</td>
                        <td>${e.referenceNumber}</td>
                        <td>${e.contactName}</td>
                        <td class="text-right g">${e.qtyIn > 0 ? `+${e.qtyIn}` : ""}</td>
                        <td class="text-right r">${e.qtyOut > 0 ? `-${e.qtyOut}` : ""}</td>
                        <td class="text-right b">${e.runningBalance}</td>
                      </tr>`
                    ).join("");
                    win.document.write(`<html><head><title>Stock Card - ${selectedProduct.alias}</title>
                      <style>
                        *{margin:0;padding:0;box-sizing:border-box}
                        body{font-family:'Segoe UI',Arial,sans-serif;padding:40px;color:#1a1a1a;font-size:13px}
                        .header{text-align:center;margin-bottom:30px;border-bottom:2px solid #1a1a1a;padding-bottom:15px}
                        .header h1{font-size:20px;font-weight:700}
                        .header p{font-size:12px;color:#666;margin-top:4px}
                        table{width:100%;border-collapse:collapse}
                        th{background:#f5f5f5;text-align:left;padding:8px 10px;font-size:11px;text-transform:uppercase;color:#666;border-bottom:2px solid #ddd}
                        td{padding:6px 10px;border-bottom:1px solid #eee}
                        .text-right{text-align:right}
                        .g{color:#16a34a;font-weight:600}
                        .r{color:#dc2626;font-weight:600}
                        .b{font-weight:700}
                        @media print{body{padding:20px}}
                      </style></head><body>
                      <div class="header">
                        <h1>STOCK CARD</h1>
                        <p>${selectedProduct.alias} · ${selectedProduct.sku} · Unit: ${selectedProduct.unit}</p>
                      </div>
                      <table><thead><tr>
                        <th>Tanggal</th><th>Tipe</th><th>Referensi</th><th>Keterangan</th>
                        <th class="text-right">IN</th><th class="text-right">OUT</th><th class="text-right">Saldo</th>
                      </tr></thead><tbody>${rows}</tbody></table>
                    </body></html>`);
                    win.document.close();
                    win.print();
                  }}>
                    <Printer className="h-3.5 w-3.5" /> Cetak
                  </Button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/40">
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Tanggal</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Tipe</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Referensi</th>
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">Keterangan</th>
                        <th className="text-right py-3 px-4 font-medium text-success">IN</th>
                        <th className="text-right py-3 px-4 font-medium text-destructive">OUT</th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">Saldo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stockCardRunning.map((e) => (
                        <tr key={e.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20">
                          <td className="py-3 px-4 text-muted-foreground text-xs">{e.date}</td>
                          <td className="py-3 px-4">
                            <Badge className={`text-[10px] border-0 ${journalTypeColors[e.type] || ""}`}>{e.type}</Badge>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{e.referenceNumber}</td>
                          <td className="py-3 px-4 text-sm text-foreground">{e.contactName}</td>
                          <td className="py-3 px-4 text-right font-semibold text-success">{e.qtyIn > 0 ? `+${e.qtyIn}` : ""}</td>
                          <td className="py-3 px-4 text-right font-semibold text-destructive">{e.qtyOut > 0 ? `-${e.qtyOut}` : ""}</td>
                          <td className="py-3 px-4 text-right font-bold text-foreground">{e.runningBalance}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>

          {/* ===== REKAP DO BULANAN ===== */}
          <TabsContent value="rekap-do" className="mt-4 space-y-4">
            <RekapDOBulanan
              month={rekapMonth}
              year={rekapYear}
              onMonthChange={setRekapMonth}
              onYearChange={setRekapYear}
              expandedCustomer={expandedCustomer}
              onToggleCustomer={(id) => setExpandedCustomer((prev) => prev === id ? null : id)}
              deliveryOrders={deliveryOrders}
            />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
