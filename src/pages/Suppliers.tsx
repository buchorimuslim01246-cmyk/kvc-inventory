import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { mockSuppliers, mockInboundOrders, type Supplier } from "@/lib/mock-data";
import { Plus, Search, Users, ChevronRight, Phone, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AddSupplierDialog from "@/components/suppliers/AddSupplierDialog";

export default function Suppliers() {
  const [search, setSearch] = useState("");
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.includes(search)
  );

  const handleAdd = (supplier: Supplier) => {
    setSuppliers((prev) => [supplier, ...prev]);
  };

  const getOrderCount = (supplierId: string) =>
    mockInboundOrders.filter((o) => o.supplierId === supplierId).length;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-header">Supplier</h1>
            <p className="page-subheader mt-1">Kelola data supplier & lihat riwayat pembelian</p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah Supplier
          </Button>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama atau telepon supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Tidak ada supplier ditemukan</p>
            </div>
          )}

          {filtered.map((supplier, i) => {
            const orderCount = getOrderCount(supplier.id);
            return (
              <Link
                key={supplier.id}
                to={`/supplier/${supplier.id}`}
                className="stat-card flex items-center gap-4 cursor-pointer group"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary shrink-0">
                  <Users className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground truncate">{supplier.name}</h3>
                    {orderCount > 0 && (
                      <Badge variant="secondary" className="text-[10px] shrink-0">
                        {orderCount} order
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5">
                    {supplier.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {supplier.phone}
                      </span>
                    )}
                    {supplier.address && (
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0" /> {supplier.address}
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

      <AddSupplierDialog open={dialogOpen} onOpenChange={setDialogOpen} onAdd={handleAdd} />
    </AppLayout>
  );
}
