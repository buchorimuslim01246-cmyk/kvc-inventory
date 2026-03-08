import { getLowStockVariants, getOutOfStockVariants, mockProducts } from "@/lib/mock-data";
import { AlertTriangle, XCircle } from "lucide-react";

export default function LowStockTable() {
  const lowStock = getLowStockVariants();
  const outOfStock = getOutOfStockVariants();
  const alerts = [
    ...outOfStock.map((v) => ({ ...v, type: "out" as const })),
    ...lowStock.map((v) => ({ ...v, type: "low" as const })),
  ];

  const findProductName = (variantId: string) =>
    mockProducts.find((p) => p.variants.some((v) => v.id === variantId))?.name ?? "-";

  if (alerts.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        Semua stok aman 👍
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Status</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Produk</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Varian</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Stok</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((item) => (
            <tr key={item.id} className="border-b border-border/50 last:border-0">
              <td className="py-2.5 px-3">
                {item.type === "out" ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
                    <XCircle className="h-3.5 w-3.5" /> Habis
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
                    <AlertTriangle className="h-3.5 w-3.5" /> Menipis
                  </span>
                )}
              </td>
              <td className="py-2.5 px-3 font-medium text-foreground">{findProductName(item.id)}</td>
              <td className="py-2.5 px-3 text-muted-foreground">
                {item.color} — {item.size}
              </td>
              <td className="py-2.5 px-3 text-right font-semibold">
                {item.stockQuantity}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
