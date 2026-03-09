import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { formatRupiah, getDOTotal, getDOTotalQty } from "@/lib/calculations";
import type { DeliveryOrder, DOStatus } from "@/lib/types";
import { useDeliveryOrders } from "@/lib/store";
import { Plus, Search, Truck, ChevronRight, FileText, CheckCircle2, XCircle, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AddDODialog from "@/components/delivery-orders/AddDODialog";

const statusConfig: Record<DOStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  Draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: FileText },
  "Menunggu Approval": { label: "Menunggu Approval", className: "bg-warning/10 text-warning", icon: FileText },
  Approved: { label: "Approved", className: "bg-primary/10 text-primary", icon: CheckCircle2 },
  Dikirim: { label: "Dikirim", className: "bg-blue-500/10 text-blue-600", icon: Send },
  Diterima: { label: "Diterima", className: "bg-success/10 text-success", icon: CheckCircle2 },
  Dibatalkan: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function DeliveryOrders() {
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useDeliveryOrders();
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = orders.filter(
    (o) =>
      o.doNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (order: DeliveryOrder) => {
    setOrders((prev) => [order, ...prev]);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-header">Delivery Order</h1>
            <p className="page-subheader mt-1">Kelola pengiriman barang ke customer</p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Buat DO Baru
          </Button>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nomor DO atau customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Truck className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Tidak ada DO ditemukan</p>
            </div>
          )}

          {filtered.map((order, i) => {
            const status = statusConfig[order.status];
            const StatusIcon = status.icon;
            return (
              <Link
                key={order.id}
                to={`/delivery-order/${order.id}`}
                className="stat-card flex items-center gap-4 cursor-pointer group"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary shrink-0">
                  <Truck className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-foreground">{order.doNumber}</h3>
                    <Badge className={`text-[10px] ${status.className} border-0 gap-1`}>
                      <StatusIcon className="h-3 w-3" />
                      {status.label}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {order.customerName} · {order.items.length} item · {getDOTotalQty(order)} unit · {formatRupiah(getDOTotal(order))}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Dibuat: {order.createdAt}
                    {order.deliveredAt && ` · Dikirim: ${order.deliveredAt}`}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>

      <AddDODialog open={dialogOpen} onOpenChange={setDialogOpen} onAdd={handleAdd} />
    </AppLayout>
  );
}
