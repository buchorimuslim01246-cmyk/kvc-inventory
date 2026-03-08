import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { type Customer } from "@/lib/mock-data";
import { useCustomers, useDeliveryOrders } from "@/lib/store";
import { Plus, Search, Building2, ChevronRight, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AddCustomerDialog from "@/components/customers/AddCustomerDialog";

export default function Customers() {
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useCustomers();
  const [deliveryOrders] = useDeliveryOrders();
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.alias.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (customer: Customer) => {
    setCustomers((prev) => [customer, ...prev]);
  };

  const getDOCount = (customerId: string) =>
    deliveryOrders.filter((o) => o.customerId === customerId).length;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-header">Customer</h1>
            <p className="page-subheader mt-1">Kelola data pelanggan & tujuan pengiriman</p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah Customer
          </Button>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama atau alias customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Building2 className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Tidak ada customer ditemukan</p>
            </div>
          )}

          {filtered.map((customer, i) => {
            const doCount = getDOCount(customer.id);
            return (
              <Link
                key={customer.id}
                to={`/customer/${customer.id}`}
                className="stat-card flex items-center gap-4 cursor-pointer group"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary shrink-0">
                  <Building2 className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground truncate">{customer.name}</h3>
                    <Badge variant="secondary" className="text-[10px] shrink-0">{customer.alias}</Badge>
                    {doCount > 0 && (
                      <Badge variant="outline" className="text-[10px] shrink-0">{doCount} DO</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5">
                    {customer.pic && <span>PIC: {customer.pic}</span>}
                    {customer.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {customer.phone}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>

      <AddCustomerDialog open={dialogOpen} onOpenChange={setDialogOpen} onAdd={handleAdd} />
    </AppLayout>
  );
}
