import React, { useState, useMemo } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { mockProducts, mockDeliveryOrders, formatRupiah, type DeliveryOrder } from "@/lib/mock-data";
import { generateJournal } from "@/lib/journal-data";
import { Search, FileBarChart, ArrowDownUp, Package, TrendingUp, TrendingDown, Users, ChevronDown, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
};

const MONTHS = [
  { value: "01", label: "Januari" }, { value: "02", label: "Februari" }, { value: "03", label: "Maret" },
  { value: "04", label: "April" }, { value: "05", label: "Mei" }, { value: "06", label: "Juni" },
  { value: "07", label: "Juli" }, { value: "08", label: "Agustus" }, { value: "09", label: "September" },
  { value: "10", label: "Oktober" }, { value: "11", label: "November" }, { value: "12", label: "Desember" },
];

interface CustomerRekapRow {
  customerId: string;
  customerName: string;
  doCount: number;
  totalQty: number;
  totalValue: number;
  items: { alias: string; unit: string; totalQty: number; totalValue: number }[];
}

function RekapDOBulanan({
  month, year, onMonthChange, onYearChange, expandedCustomer, onToggleCustomer,
}: {
  month: string; year: string; onMonthChange: (v: string) => void; onYearChange: (v: string) => void;
  expandedCustomer: string | null; onToggleCustomer: (id: string) => void;
}) {
  const rekapData = useMemo(() => {
    const filtered = mockDeliveryOrders.filter((d) => {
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

  const years = Array.from(new Set(mockDeliveryOrders.map((d) => d.createdAt.split("-")[0]))).sort().reverse();
  if (!years.includes(year)) years.unshift(year);

  return (
    <div className="space-y-4">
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

  const journal = useMemo(() => generateJournal(), []);

  const filteredProducts = mockProducts.filter(
    (p) => p.alias.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const filteredJournal = journal.filter(
    (j) =>
      j.productAlias.toLowerCase().includes(search.toLowerCase()) ||
      j.referenceNumber.toLowerCase().includes(search.toLowerCase()) ||
      j.contactName.toLowerCase().includes(search.toLowerCase())
  );

  const totalStockValue = mockProducts.reduce((sum, p) => sum + p.stockBalance * p.buyPrice, 0);
  const totalIn = journal.reduce((sum, j) => sum + j.qtyIn, 0);
  const totalOut = journal.reduce((sum, j) => sum + j.qtyOut, 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="page-header">Laporan</h1>
          <p className="page-subheader mt-1">Inventory Query, Journal Keluar Masuk, Rekap DO</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="stat-card">
            <div className="flex items-center gap-2 text-muted-foreground text-sm"><Package className="h-4 w-4" />Total SKU</div>
            <p className="text-xl font-bold text-foreground mt-1">{mockProducts.length}</p>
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
            <TabsTrigger value="rekap-do" className="gap-1.5"><Users className="h-3.5 w-3.5" />Rekap DO Bulanan</TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="mt-4 space-y-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Cari produk..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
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
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Cari referensi, produk, kontak..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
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

          <TabsContent value="rekap-do" className="mt-4 space-y-4">
            <RekapDOBulanan
              month={rekapMonth}
              year={rekapYear}
              onMonthChange={setRekapMonth}
              onYearChange={setRekapYear}
              expandedCustomer={expandedCustomer}
              onToggleCustomer={(id) => setExpandedCustomer((prev) => prev === id ? null : id)}
            />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
