import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { formatRupiah, getMargin } from "@/lib/calculations";
import type { Product } from "@/lib/types";
import { useProducts } from "@/lib/store";
import { Plus, Search, Package } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AddProductDialog from "@/components/products/AddProductDialog";

export default function Products() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [products, setProducts] = useProducts();

  const filtered = products.filter(
    (p) =>
      p.alias.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-header">Master Produk</h1>
            <p className="page-subheader mt-1">Kelola semua item inventaris</p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah Produk
          </Button>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari alias, SKU, atau kategori..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Tidak ada produk ditemukan</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">SKU</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Alias</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Kategori</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Unit</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">Harga Beli</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">Harga Jual</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">Margin</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">Stok</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => {
                    const margin = getMargin(p);
                    return (
                      <tr key={p.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{p.sku}</td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-foreground">{p.alias}</span>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="secondary" className="text-[10px]">{p.category}</Badge>
                        </td>
                        <td className="py-3 px-4 text-center text-muted-foreground">{p.unit}</td>
                        <td className="py-3 px-4 text-right text-muted-foreground">{formatRupiah(p.buyPrice)}</td>
                        <td className="py-3 px-4 text-right text-foreground font-medium">{formatRupiah(p.sellPrice)}</td>
                        <td className="py-3 px-4 text-right">
                          <span className={margin > 20 ? "text-success font-medium" : "text-muted-foreground"}>
                            {margin.toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {p.stockBalance === 0 ? (
                            <Badge variant="destructive" className="text-xs">Habis</Badge>
                          ) : p.stockBalance <= 5 ? (
                            <span className="font-semibold text-warning">{p.stockBalance} {p.unit}</span>
                          ) : (
                            <span className="font-semibold text-foreground">{p.stockBalance} {p.unit}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AddProductDialog open={dialogOpen} onOpenChange={setDialogOpen} onAdd={handleAddProduct} />
    </AppLayout>
  );
}
