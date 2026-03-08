import { useProducts } from "@/lib/store";
import { AlertTriangle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function LowStockTable() {
  const [products] = useProducts();
  const low = products.filter((p) => p.stockBalance > 0 && p.stockBalance <= 5);
  const out = products.filter((p) => p.stockBalance === 0);
  const all = [
    ...out.map((p) => ({ ...p, type: "out" as const })),
    ...low.map((p) => ({ ...p, type: "low" as const })),
  ];

  if (all.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        Semua item stoknya aman 👍
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">Item</th>
            <th className="text-left py-3 px-4 font-medium text-muted-foreground">SKU</th>
            <th className="text-center py-3 px-4 font-medium text-muted-foreground">Unit</th>
            <th className="text-right py-3 px-4 font-medium text-muted-foreground">Stok</th>
          </tr>
        </thead>
        <tbody>
          {all.map((p) => (
            <tr key={p.id} className="border-b border-border/50 last:border-0">
              <td className="py-3 px-4">
                {p.type === "out" ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
                    <XCircle className="h-3.5 w-3.5" /> Habis
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
                    <AlertTriangle className="h-3.5 w-3.5" /> Menipis
                  </span>
                )}
              </td>
              <td className="py-3 px-4 font-medium text-foreground">{p.alias}</td>
              <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{p.sku}</td>
              <td className="py-3 px-4 text-center text-muted-foreground">{p.unit}</td>
              <td className="py-3 px-4 text-right font-semibold">
                {p.stockBalance === 0 ? (
                  <span className="text-destructive">0</span>
                ) : (
                  <span className="text-warning">{p.stockBalance}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
