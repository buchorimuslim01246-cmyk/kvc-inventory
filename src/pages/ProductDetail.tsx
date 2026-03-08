import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { mockProducts, formatRupiah, COLORS, SIZES, type Variant } from "@/lib/mock-data";
import { ArrowLeft, Plus, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AddVariantDialog from "@/components/products/AddVariantDialog";
import VariantQRDialog from "@/components/products/VariantQRDialog";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const product = mockProducts.find((p) => p.id === id);
  const [variants, setVariants] = useState<Variant[]>(product?.variants ?? []);
  const [addOpen, setAddOpen] = useState(false);
  const [qrVariant, setQrVariant] = useState<Variant | null>(null);

  if (!product) {
    return (
      <AppLayout>
        <div className="text-center py-20 text-muted-foreground">
          <p>Produk tidak ditemukan</p>
          <Link to="/produk" className="text-primary underline text-sm mt-2 inline-block">
            Kembali ke daftar produk
          </Link>
        </div>
      </AppLayout>
    );
  }

  const handleAddVariant = (variant: Variant) => {
    setVariants((prev) => [...prev, variant]);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Back + Header */}
        <div>
          <Link
            to="/produk"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="page-header">
                {product.name}
                {product.aliasName && <span className="text-muted-foreground text-base font-normal ml-2">({product.aliasName})</span>}
              </h1>
              <p className="page-subheader mt-1">
                {product.category} · Dibuat {product.createdAt}
              </p>
            </div>
            <Button onClick={() => setAddOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Tambah Varian
            </Button>
          </div>
        </div>

        {/* Variant Table */}
        <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Daftar Varian</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{variants.length} varian terdaftar</p>
          </div>

          {variants.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              Belum ada varian. Klik "Tambah Varian" untuk memulai.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">SKU</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Warna</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Ukuran</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">Stok</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">Harga Beli</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">QR</th>
                  </tr>
                </thead>
                <tbody>
                  {variants.map((v) => (
                    <tr key={v.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs font-medium text-foreground">{v.sku}</td>
                      <td className="py-3 px-4 text-foreground">{v.color}</td>
                      <td className="py-3 px-4 text-foreground">{v.size}</td>
                      <td className="py-3 px-4 text-right">
                        {v.stockQuantity === 0 ? (
                          <Badge variant="destructive" className="text-xs">Habis</Badge>
                        ) : v.stockQuantity <= 5 ? (
                          <span className="font-semibold text-warning">{v.stockQuantity}</span>
                        ) : (
                          <span className="font-semibold text-foreground">{v.stockQuantity}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-muted-foreground">
                        {formatRupiah(v.unitCost)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setQrVariant(v)}
                          className="h-8 w-8 p-0"
                        >
                          <QrCode className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AddVariantDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        productName={product.name}
        productAlias={product.aliasName}
        onAdd={handleAddVariant}
      />

      <VariantQRDialog
        variant={qrVariant}
        productName={product.name}
        onClose={() => setQrVariant(null)}
      />
    </AppLayout>
  );
}
