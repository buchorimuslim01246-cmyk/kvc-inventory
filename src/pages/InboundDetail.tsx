import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import {
  mockInboundOrders,
  formatRupiah,
  getInboundTotal,
  getInboundTotalQty,
  type InboundOrder,
  type InboundStatus,
} from "@/lib/mock-data";
import { ArrowLeft, CheckCircle2, XCircle, FileText, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const statusConfig: Record<InboundStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  Draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: FileText },
  Received: { label: "Diterima", className: "bg-success/10 text-success", icon: CheckCircle2 },
  Cancelled: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function InboundDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const initialOrder = mockInboundOrders.find((o) => o.id === id);
  const [order, setOrder] = useState<InboundOrder | undefined>(initialOrder);
  const [confirmReceive, setConfirmReceive] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!order) {
    return (
      <AppLayout>
        <div className="text-center py-20 text-muted-foreground">
          <p>Pesanan tidak ditemukan</p>
          <Link to="/inbound" className="text-primary underline text-sm mt-2 inline-block">
            Kembali ke daftar
          </Link>
        </div>
      </AppLayout>
    );
  }

  const status = statusConfig[order.status];
  const StatusIcon = status.icon;

  const handleReceive = () => {
    const today = new Date().toISOString().slice(0, 10);
    setOrder({ ...order, status: "Received", receivedAt: today });

    // Simulate stock update
    const stockChanges = order.items.map(
      (item) => `+${item.quantity} ${item.productName} (${item.color} ${item.size})`
    );

    toast({
      title: "✅ Barang Diterima",
      description: (
        <div className="space-y-1 text-sm">
          <p className="font-medium">Stok diperbarui:</p>
          {stockChanges.map((change, i) => (
            <p key={i} className="text-muted-foreground">{change}</p>
          ))}
        </div>
      ),
    });

    setConfirmReceive(false);
  };

  const handleCancelOrder = () => {
    setOrder({ ...order, status: "Cancelled" });
    toast({
      title: "Pesanan Dibatalkan",
      description: `${order.orderNumber} telah dibatalkan.`,
    });
    setConfirmCancel(false);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Back + Header */}
        <div>
          <Link
            to="/inbound"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="page-header">{order.orderNumber}</h1>
                <Badge className={`${status.className} border-0 gap-1`}>
                  <StatusIcon className="h-3.5 w-3.5" />
                  {status.label}
                </Badge>
              </div>
              <p className="page-subheader mt-1">
                Supplier: <span className="font-medium text-foreground">{order.supplierName}</span>
              </p>
              {order.notes && (
                <p className="text-sm text-muted-foreground mt-1 italic">"{order.notes}"</p>
              )}
            </div>

            {order.status === "Draft" && (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setConfirmCancel(true)}>
                  Batalkan
                </Button>
                <Button onClick={() => setConfirmReceive(true)} className="gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Terima Barang
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Total Item</p>
            <p className="text-xl font-bold text-foreground">{order.items.length} produk</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Total Unit</p>
            <p className="text-xl font-bold text-foreground">{getInboundTotalQty(order).toLocaleString("id-ID")}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Total Nilai</p>
            <p className="text-xl font-bold text-primary">{formatRupiah(getInboundTotal(order))}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Daftar Barang</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Produk</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Varian</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">SKU</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Qty</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Harga Satuan</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">{item.productName}</td>
                    <td className="py-3 px-4 text-muted-foreground">{item.color} — {item.size}</td>
                    <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{item.sku}</td>
                    <td className="py-3 px-4 text-right font-semibold text-foreground">{item.quantity}</td>
                    <td className="py-3 px-4 text-right text-muted-foreground">{formatRupiah(item.unitCost)}</td>
                    <td className="py-3 px-4 text-right font-medium text-foreground">{formatRupiah(item.quantity * item.unitCost)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-muted/30">
                  <td colSpan={3} className="py-3 px-4 font-semibold text-foreground">Total</td>
                  <td className="py-3 px-4 text-right font-bold text-foreground">{getInboundTotalQty(order)}</td>
                  <td className="py-3 px-4"></td>
                  <td className="py-3 px-4 text-right font-bold text-primary">{formatRupiah(getInboundTotal(order))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Dates */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p>Dibuat: {order.createdAt}</p>
          {order.receivedAt && <p>Diterima: {order.receivedAt}</p>}
        </div>
      </div>

      {/* Confirm Receive Dialog */}
      <AlertDialog open={confirmReceive} onOpenChange={setConfirmReceive}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              Konfirmasi Penerimaan Barang
            </AlertDialogTitle>
            <AlertDialogDescription>
              Stok {getInboundTotalQty(order)} unit dari {order.items.length} varian akan ditambahkan ke inventaris.
              Aksi ini tidak bisa dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleReceive}>Ya, Terima Barang</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Cancel Dialog */}
      <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Batalkan Pesanan?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Pesanan {order.orderNumber} akan dibatalkan. Stok tidak akan berubah.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Kembali</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelOrder} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Ya, Batalkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
