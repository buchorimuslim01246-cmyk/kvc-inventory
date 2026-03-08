import { useParams, Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { mockSuppliers, mockInboundOrders, formatRupiah, getInboundTotal, getInboundTotalQty, type InboundStatus } from "@/lib/mock-data";
import { ArrowLeft, Phone, MapPin, FileText, CheckCircle2, XCircle, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const statusConfig: Record<InboundStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  Draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: FileText },
  Received: { label: "Diterima", className: "bg-success/10 text-success", icon: CheckCircle2 },
  Cancelled: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function SupplierDetail() {
  const { id } = useParams<{ id: string }>();
  const supplier = mockSuppliers.find((s) => s.id === id);

  if (!supplier) {
    return (
      <AppLayout>
        <div className="text-center py-20 text-muted-foreground">
          <p>Supplier tidak ditemukan</p>
          <Link to="/supplier" className="text-primary underline text-sm mt-2 inline-block">
            Kembali ke daftar supplier
          </Link>
        </div>
      </AppLayout>
    );
  }

  const relatedOrders = mockInboundOrders.filter((o) => o.supplierId === supplier.id);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <Link
            to="/supplier"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
          <h1 className="page-header">{supplier.name}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-2">
            {supplier.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="h-4 w-4" /> {supplier.phone}
              </span>
            )}
            {supplier.address && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" /> {supplier.address}
              </span>
            )}
          </div>
          {supplier.notes && (
            <p className="text-sm text-muted-foreground mt-2 italic">{supplier.notes}</p>
          )}
        </div>

        {/* Related Inbound Orders */}
        <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Riwayat Barang Masuk</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{relatedOrders.length} pesanan</p>
          </div>

          {relatedOrders.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              Belum ada pesanan dari supplier ini.
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {relatedOrders.map((order) => {
                const status = statusConfig[order.status];
                const StatusIcon = status.icon;
                return (
                  <Link
                    key={order.id}
                    to={`/inbound/${order.id}`}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-muted/20 transition-colors"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-primary shrink-0">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground text-sm">{order.orderNumber}</span>
                        <Badge className={`text-[10px] ${status.className} border-0 gap-1`}>
                          <StatusIcon className="h-3 w-3" />
                          {status.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {order.items.length} item · {getInboundTotalQty(order)} unit · {formatRupiah(getInboundTotal(order))} · {order.createdAt}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
