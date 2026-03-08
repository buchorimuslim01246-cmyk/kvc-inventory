import { useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { mockDeliveryOrders, formatRupiah, getDOTotal, getDOTotalQty, type DeliveryOrder, type DOStatus } from "@/lib/mock-data";
import { ArrowLeft, CheckCircle2, XCircle, FileText, Send, Printer, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const statusConfig: Record<DOStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  Draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: FileText },
  "Menunggu Approval": { label: "Menunggu Approval", className: "bg-warning/10 text-warning", icon: FileText },
  Approved: { label: "Approved", className: "bg-primary/10 text-primary", icon: CheckCircle2 },
  Dikirim: { label: "Dikirim", className: "bg-blue-500/10 text-blue-600", icon: Send },
  Diterima: { label: "Diterima", className: "bg-success/10 text-success", icon: CheckCircle2 },
  Dibatalkan: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function DODetail() {
  const { id } = useParams<{ id: string }>();
  const initialOrder = mockDeliveryOrders.find((o) => o.id === id);
  const [order, setOrder] = useState<DeliveryOrder | undefined>(initialOrder);
  const [confirmSend, setConfirmSend] = useState(false);
  const [confirmReceive, setConfirmReceive] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  if (!order) {
    return (
      <AppLayout>
        <div className="text-center py-20 text-muted-foreground">
          <p>Delivery Order tidak ditemukan</p>
          <Link to="/delivery-order" className="text-primary underline text-sm mt-2 inline-block">Kembali</Link>
        </div>
      </AppLayout>
    );
  }

  const status = statusConfig[order.status];
  const StatusIcon = status.icon;

  const handleSubmitApproval = () => {
    setOrder({ ...order, status: "Menunggu Approval" });
    toast({ title: "📋 Menunggu Approval", description: `${order.doNumber} telah diajukan untuk approval` });
  };

  const handleApprove = () => {
    setOrder({ ...order, status: "Approved" });
    toast({ title: "✅ DO Approved", description: `${order.doNumber} telah di-approve` });
  };

  const handleSend = () => {
    const today = new Date().toISOString().slice(0, 10);
    setOrder({ ...order, status: "Dikirim", deliveredAt: today });
    toast({ title: "📦 DO Dikirim", description: `${order.doNumber} telah dikirim ke ${order.customerName}` });
    setConfirmSend(false);
  };

  const handleReceive = () => {
    setOrder({ ...order, status: "Diterima" });
    toast({ title: "✅ DO Diterima", description: `${order.doNumber} telah diterima oleh ${order.customerName}` });
    setConfirmReceive(false);
  };

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Delivery Order - ${order.doNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1a1a1a; font-size: 13px; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #1a1a1a; padding-bottom: 15px; }
            .header h1 { font-size: 22px; font-weight: 700; letter-spacing: 1px; }
            .header p { font-size: 12px; color: #666; margin-top: 4px; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px; }
            .info-box { }
            .info-box h3 { font-size: 11px; text-transform: uppercase; color: #888; margin-bottom: 6px; letter-spacing: 0.5px; }
            .info-box p { font-size: 13px; line-height: 1.5; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th { background: #f5f5f5; text-align: left; padding: 8px 10px; font-size: 11px; text-transform: uppercase; color: #666; border-bottom: 2px solid #ddd; }
            td { padding: 8px 10px; border-bottom: 1px solid #eee; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-mono { font-family: 'Courier New', monospace; font-size: 11px; }
            .total-row { background: #f9f9f9; font-weight: 700; }
            .signatures { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-top: 60px; text-align: center; }
            .sig-box { }
            .sig-box p:first-child { font-size: 11px; color: #888; margin-bottom: 60px; }
            .sig-box p:last-child { border-top: 1px solid #ccc; padding-top: 6px; font-size: 12px; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>DELIVERY ORDER</h1>
            <p>${order.doNumber} · ${order.createdAt}</p>
          </div>
          <div class="info-grid">
            <div class="info-box">
              <h3>Kepada</h3>
              <p><strong>${order.customerName}</strong></p>
              <p>${order.customerAddress}</p>
            </div>
            <div class="info-box">
              <h3>Info DO</h3>
              <p>No: ${order.doNumber}</p>
              <p>Tanggal: ${order.createdAt}</p>
              ${order.notes ? `<p>Catatan: ${order.notes}</p>` : ""}
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>Item</th>
                <th>SKU</th>
                <th class="text-center">Unit</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Harga</th>
                <th class="text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map((item, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${item.alias}</td>
                  <td class="font-mono">${item.sku}</td>
                  <td class="text-center">${item.unit}</td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">${new Intl.NumberFormat("id-ID").format(item.sellPrice)}</td>
                  <td class="text-right">${new Intl.NumberFormat("id-ID").format(item.quantity * item.sellPrice)}</td>
                </tr>
              `).join("")}
              <tr class="total-row">
                <td colspan="4">Total</td>
                <td class="text-right">${getDOTotalQty(order)}</td>
                <td></td>
                <td class="text-right">Rp ${new Intl.NumberFormat("id-ID").format(getDOTotal(order))}</td>
              </tr>
            </tbody>
          </table>
          <div class="signatures">
            <div class="sig-box"><p>Disiapkan oleh</p><p>( ________________ )</p></div>
            <div class="sig-box"><p>Pengirim</p><p>( ________________ )</p></div>
            <div class="sig-box"><p>Penerima</p><p>( ________________ )</p></div>
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <Link to="/delivery-order" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="page-header">{order.doNumber}</h1>
                <Badge className={`${status.className} border-0 gap-1`}>
                  <StatusIcon className="h-3.5 w-3.5" />
                  {status.label}
                </Badge>
              </div>
              <p className="page-subheader mt-1">
                Customer: <span className="font-medium text-foreground">{order.customerName}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">{order.customerAddress}</p>
              {order.notes && <p className="text-sm text-muted-foreground mt-1 italic">"{order.notes}"</p>}
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" onClick={handlePrint} className="gap-2">
                <Printer className="h-4 w-4" /> Cetak PDF
              </Button>
              {order.status === "Draft" && (
                <Button variant="outline" onClick={handleSubmitApproval} className="gap-2">
                  <FileText className="h-4 w-4" /> Ajukan Approval
                </Button>
              )}
              {order.status === "Menunggu Approval" && (
                <Button onClick={handleApprove} className="gap-2 bg-primary">
                  <CheckCircle2 className="h-4 w-4" /> Approve
                </Button>
              )}
              {order.status === "Approved" && (
                <Button onClick={() => setConfirmSend(true)} className="gap-2">
                  <Send className="h-4 w-4" /> Kirim
                </Button>
              )}
              {order.status === "Dikirim" && (
                <Button onClick={() => setConfirmReceive(true)} className="gap-2">
                  <CheckCircle2 className="h-4 w-4" /> Tandai Diterima
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Total Item</p>
            <p className="text-xl font-bold text-foreground">{order.items.length} produk</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Total Unit</p>
            <p className="text-xl font-bold text-foreground">{getDOTotalQty(order).toLocaleString("id-ID")}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Total Nilai</p>
            <p className="text-xl font-bold text-primary">{formatRupiah(getDOTotal(order))}</p>
          </div>
        </div>

        {/* Items Table */}
        <div ref={printRef} className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Daftar Barang</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Item</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">SKU</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">Unit</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Qty</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Harga Jual</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">{item.alias}</td>
                    <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{item.sku}</td>
                    <td className="py-3 px-4 text-center text-muted-foreground">{item.unit}</td>
                    <td className="py-3 px-4 text-right font-semibold text-foreground">{item.quantity}</td>
                    <td className="py-3 px-4 text-right text-muted-foreground">{formatRupiah(item.sellPrice)}</td>
                    <td className="py-3 px-4 text-right font-medium text-foreground">{formatRupiah(item.quantity * item.sellPrice)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-muted/30">
                  <td colSpan={3} className="py-3 px-4 font-semibold text-foreground">Total</td>
                  <td className="py-3 px-4 text-right font-bold text-foreground">{getDOTotalQty(order)}</td>
                  <td className="py-3 px-4"></td>
                  <td className="py-3 px-4 text-right font-bold text-primary">{formatRupiah(getDOTotal(order))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="text-xs text-muted-foreground space-y-1">
          <p>Dibuat: {order.createdAt}</p>
          {order.deliveredAt && <p>Dikirim: {order.deliveredAt}</p>}
        </div>
      </div>

      {/* Confirm Send */}
      <AlertDialog open={confirmSend} onOpenChange={setConfirmSend}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Send className="h-5 w-5 text-blue-500" /> Kirim Delivery Order?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {getDOTotalQty(order)} unit dari {order.items.length} item akan dikirim ke {order.customerName}. Stok akan berkurang.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleSend}>Ya, Kirim</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Receive */}
      <AlertDialog open={confirmReceive} onOpenChange={setConfirmReceive}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" /> Tandai Diterima?
            </AlertDialogTitle>
            <AlertDialogDescription>
              DO {order.doNumber} akan ditandai telah diterima oleh {order.customerName}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleReceive}>Ya, Diterima</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
