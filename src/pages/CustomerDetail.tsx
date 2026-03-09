import { useParams, Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { formatRupiah, getDOTotal, getDOTotalQty } from "@/lib/calculations";
import type { DOStatus } from "@/lib/types";
import { useCustomers, useDeliveryOrders } from "@/lib/store";
import { ArrowLeft, Phone, MapPin, User, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const statusConfig: Record<DOStatus, { label: string; className: string }> = {
  Draft: { label: "Draft", className: "bg-muted text-muted-foreground" },
  "Menunggu Approval": { label: "Menunggu Approval", className: "bg-warning/10 text-warning" },
  Approved: { label: "Approved", className: "bg-primary/10 text-primary" },
  Dikirim: { label: "Dikirim", className: "bg-blue-500/10 text-blue-600" },
  Diterima: { label: "Diterima", className: "bg-success/10 text-success" },
  Dibatalkan: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive" },
};

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const [customers] = useCustomers();
  const [deliveryOrders] = useDeliveryOrders();
  const customer = customers.find((c) => c.id === id);

  if (!customer) {
    return (
      <AppLayout>
        <div className="text-center py-20 text-muted-foreground">
          <p>Customer tidak ditemukan</p>
          <Link to="/customer" className="text-primary underline text-sm mt-2 inline-block">Kembali</Link>
        </div>
      </AppLayout>
    );
  }

  const relatedDOs = deliveryOrders.filter((o) => o.customerId === customer.id);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <Link to="/customer" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
          <h1 className="page-header">{customer.name}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-2">
            <Badge variant="secondary">{customer.alias}</Badge>
            {customer.pic && <span className="flex items-center gap-1.5"><User className="h-4 w-4" /> {customer.pic}</span>}
            {customer.phone && <span className="flex items-center gap-1.5"><Phone className="h-4 w-4" /> {customer.phone}</span>}
          </div>
          {customer.address && (
            <p className="flex items-start gap-1.5 text-sm text-muted-foreground mt-2">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0" /> {customer.address}
            </p>
          )}
        </div>

        <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Riwayat Delivery Order</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{relatedDOs.length} DO</p>
          </div>
          {relatedDOs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">Belum ada DO untuk customer ini.</div>
          ) : (
            <div className="divide-y divide-border/50">
              {relatedDOs.map((order) => {
                const status = statusConfig[order.status];
                return (
                  <Link key={order.id} to={`/delivery-order/${order.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/20 transition-colors">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-primary shrink-0">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground text-sm">{order.doNumber}</span>
                        <Badge className={`text-[10px] ${status.className} border-0`}>{status.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {order.items.length} item · {getDOTotalQty(order)} unit · {formatRupiah(getDOTotal(order))} · {order.createdAt}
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
