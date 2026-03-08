import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { mockProducts, formatRupiah, type Product } from "@/lib/mock-data";
import { Plus, Search, Package, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AddProductDialog from "@/components/products/AddProductDialog";

export default function Products() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>(mockProducts);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.aliasName.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-header">Produk</h1>
            <p className="page-subheader mt-1">Kelola semua model & varian produk</p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Tambah Produk
          </Button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari produk atau kategori..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Product List */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Tidak ada produk ditemukan</p>
            </div>
          )}

          {filtered.map((product, i) => {
            const totalStock = product.variants.reduce((s, v) => s + v.stockQuantity, 0);
            const stockValue = product.variants.reduce((s, v) => s + v.stockQuantity * v.unitCost, 0);
            const hasLow = product.variants.some((v) => v.stockQuantity <= 5);

            return (
              <Link
                key={product.id}
                to={`/produk/${product.id}`}
                className="stat-card flex items-center gap-4 cursor-pointer group"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary shrink-0">
                  <Package className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground truncate">{product.name}</h3>
                    {product.aliasName && (
                      <Badge variant="secondary" className="text-[10px] shrink-0">
                        {product.aliasName}
                      </Badge>
                    )}
                    {hasLow && (
                      <Badge variant="outline" className="text-warning border-warning/30 text-[10px] shrink-0">
                        Stok Rendah
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {product.category} · {product.variants.length} varian · {totalStock} unit · {formatRupiah(stockValue)}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>

      <AddProductDialog open={dialogOpen} onOpenChange={setDialogOpen} onAdd={handleAddProduct} />
    </AppLayout>
  );
}
