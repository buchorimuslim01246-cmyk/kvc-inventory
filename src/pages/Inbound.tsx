import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import {
  mockInboundOrders,
  formatRupiah,
  getInboundTotal,
  getInboundTotalQty,
  type InboundOrder,
  type InboundStatus,
} from "@/lib/mock-data";
import { Plus, Search, ClipboardList, ChevronRight, Truck, CheckCircle2, XCircle, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AddInboundDialog from "@/components/inbound/AddInboundDialog";

const statusConfig: Record<InboundStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  Draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: FileText },
  Received: { label: "Diterima", className: "bg-success/10 text-success", icon: CheckCircle2 },
  Cancelled: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function Inbound() {
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState<InboundOrder[]>(mockInboundOrders);
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = orders.filter(
    (o) =>
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.supplierName.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (order: InboundOrder) => {
    setOrders((prev) => [order, ...prev]);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-header">Barang Masuk</h1>
            <p className="page-subheader mt-1">Kelola pembelian barang dari supplier</p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Buat Pesanan
          </Button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nomor order atau supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Order List */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <ClipboardList className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Tidak ada pesanan ditemukan</p>
            </div>
          )}

          {filtered.map((order, i) => {
            const status = statusConfig[order.status];
            const StatusIcon = status.icon;

            return (
              <Link
                key={order.id}
                to={`/inbound/${order.id}`}
                className="stat-card flex items-center gap-4 cursor-pointer group"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary shrink-0">
                  <Truck className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-foreground">{order.orderNumber}</h3>
                    <Badge className={`text-[10px] ${status.className} border-0 gap-1`}>
                      <StatusIcon className="h-3 w-3" />
                      {status.label}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {order.supplierName} · {order.items.length} item · {getInboundTotalQty(order)} unit · {formatRupiah(getInboundTotal(order))}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Dibuat: {order.createdAt}
                    {order.receivedAt && ` · Diterima: ${order.receivedAt}`}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>

      <AddInboundDialog open={dialogOpen} onOpenChange={setDialogOpen} onAdd={handleAdd} />
    </AppLayout>
  );
}
