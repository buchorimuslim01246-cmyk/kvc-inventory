import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { getReturnTotal, getReturnTotalQty } from "@/lib/return-data";
import { formatRupiah } from "@/lib/calculations";
import type { ReturnOrder, ReturnStatus } from "@/lib/types";
import { useReturns } from "@/lib/store";
import { ArrowLeft, FileText, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

const statusConfig: Record<ReturnStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  Draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: FileText },
  Diproses: { label: "Diproses", className: "bg-blue-500/10 text-blue-600", icon: Loader2 },
  Selesai: { label: "Selesai", className: "bg-success/10 text-success", icon: CheckCircle2 },
  Dibatalkan: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function ReturnDetail() {
  const { id } = useParams<{ id: string }>();
  const [allReturns, setAllReturns] = useReturns();
  const ret = allReturns.find((r) => r.id === id);

  if (!ret) {
    return (
      <AppLayout>
        <div className="text-center py-20 text-muted-foreground">
          <p>Retur tidak ditemukan</p>
          <Link to="/retur" className="text-primary underline text-sm mt-2 inline-block">Kembali</Link>
        </div>
      </AppLayout>
    );
  }

  const status = statusConfig[ret.status];
  const StatusIcon = status.icon;

  const updateReturn = (updated: ReturnOrder) => {
    setAllReturns((prev) => prev.map((r) => r.id === updated.id ? updated : r));
  };

  const handleProcess = () => {
    updateReturn({ ...ret, status: "Diproses" });
    toast({ title: "🔄 Retur diproses", description: `${ret.returnNumber} sedang diproses` });
  };

  const handleComplete = () => {
    const today = new Date().toISOString().slice(0, 10);
    updateReturn({ ...ret, status: "Selesai", completedAt: today });
    toast({ title: "✅ Retur selesai", description: `${ret.returnNumber} telah diselesaikan` });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <Link to="/retur" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="page-header">{ret.returnNumber}</h1>
                <Badge className={`${status.className} border-0 gap-1`}><StatusIcon className="h-3.5 w-3.5" />{status.label}</Badge>
                <Badge variant="outline">{ret.type === "Supplier" ? "→ Supplier" : "← Customer"}</Badge>
              </div>
              <p className="page-subheader mt-1">{ret.type}: <span className="font-medium text-foreground">{ret.contactName}</span></p>
              <p className="text-xs text-muted-foreground mt-1">Ref: {ret.referenceNumber}</p>
              <p className="text-sm text-muted-foreground mt-1 italic">Alasan: "{ret.reason}"</p>
            </div>
            <div className="flex gap-2">
              {ret.status === "Draft" && <Button onClick={handleProcess}>Proses Retur</Button>}
              {ret.status === "Diproses" && <Button onClick={handleComplete} className="gap-2"><CheckCircle2 className="h-4 w-4" />Selesaikan</Button>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="stat-card"><p className="text-sm text-muted-foreground">Total Item</p><p className="text-xl font-bold text-foreground">{ret.items.length} produk</p></div>
          <div className="stat-card"><p className="text-sm text-muted-foreground">Total Unit</p><p className="text-xl font-bold text-foreground">{getReturnTotalQty(ret)}</p></div>
          <div className="stat-card"><p className="text-sm text-muted-foreground">Total Nilai</p><p className="text-xl font-bold text-primary">{formatRupiah(getReturnTotal(ret))}</p></div>
        </div>

        <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border"><h2 className="font-semibold text-foreground">Daftar Barang Retur</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Item</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">SKU</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">Unit</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Qty</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Harga</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {ret.items.map((item) => (
                  <tr key={item.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20">
                    <td className="py-3 px-4 font-medium text-foreground">{item.alias}</td>
                    <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{item.sku}</td>
                    <td className="py-3 px-4 text-center text-muted-foreground">{item.unit}</td>
                    <td className="py-3 px-4 text-right font-semibold text-foreground">{item.quantity}</td>
                    <td className="py-3 px-4 text-right text-muted-foreground">{formatRupiah(item.unitPrice)}</td>
                    <td className="py-3 px-4 text-right font-medium text-foreground">{formatRupiah(item.quantity * item.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
