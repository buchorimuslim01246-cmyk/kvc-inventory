import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { getReturnTotal, getReturnTotalQty } from "@/lib/return-data";
import { formatRupiah } from "@/lib/calculations";
import type { ReturnOrder, ReturnStatus } from "@/lib/types";
import { useReturns } from "@/lib/store";
import { Search, ChevronRight, RotateCcw, FileText, Loader2, CheckCircle2, XCircle, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AddReturnDialog from "@/components/returns/AddReturnDialog";

const statusConfig: Record<ReturnStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  Draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: FileText },
  Diproses: { label: "Diproses", className: "bg-blue-500/10 text-blue-600", icon: Loader2 },
  Selesai: { label: "Selesai", className: "bg-success/10 text-success", icon: CheckCircle2 },
  Dibatalkan: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function Returns() {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [returns, setReturns] = useReturns();
  const [showAdd, setShowAdd] = useState(false);

  const filtered = returns.filter((r) => {
    const matchSearch =
      r.returnNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.contactName.toLowerCase().includes(search.toLowerCase());
    if (tab === "all") return matchSearch;
    if (tab === "supplier") return matchSearch && r.type === "Supplier";
    if (tab === "customer") return matchSearch && r.type === "Customer";
    return matchSearch;
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-header">Retur Barang</h1>
            <p className="page-subheader mt-1">Kelola retur ke supplier dan dari customer</p>
          </div>
          <Button onClick={() => setShowAdd(true)} className="gap-1.5">
            <Plus className="h-4 w-4" /> Buat Retur
          </Button>
        </div>

        <AddReturnDialog open={showAdd} onOpenChange={setShowAdd} onAdd={(order) => setReturns((prev) => [order, ...prev])} />

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="all">Semua</TabsTrigger>
            <TabsTrigger value="supplier">Retur ke Supplier</TabsTrigger>
            <TabsTrigger value="customer">Retur dari Customer</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Cari nomor retur atau nama..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <RotateCcw className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Tidak ada retur ditemukan</p>
            </div>
          )}
          {filtered.map((ret, i) => {
            const status = statusConfig[ret.status];
            const StatusIcon = status.icon;
            return (
              <Link
                key={ret.id}
                to={`/retur/${ret.id}`}
                className="stat-card flex items-center gap-4 cursor-pointer group"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-lg shrink-0 ${ret.type === "Supplier" ? "bg-warning/10 text-warning" : "bg-blue-500/10 text-blue-600"}`}>
                  <RotateCcw className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-foreground">{ret.returnNumber}</h3>
                    <Badge className={`text-[10px] border-0 gap-1 ${status.className}`}>
                      <StatusIcon className="h-3 w-3" />{status.label}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">{ret.type === "Supplier" ? "→ Supplier" : "← Customer"}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {ret.contactName} · Ref: {ret.referenceNumber} · {getReturnTotalQty(ret)} unit · {formatRupiah(getReturnTotal(ret))}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{ret.reason}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
