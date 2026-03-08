import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import {
  mockSuppliers,
  mockProducts,
  formatRupiah,
  type InboundOrder,
  type InboundItem,
} from "@/lib/mock-data";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (order: InboundOrder) => void;
}

interface DraftItem {
  productId: string;
  variantId: string;
  quantity: string;
}

export default function AddInboundDialog({ open, onOpenChange, onAdd }: Props) {
  const [supplier, setSupplier] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<DraftItem[]>([{ productId: "", variantId: "", quantity: "" }]);

  const addRow = () => setItems((prev) => [...prev, { productId: "", variantId: "", quantity: "" }]);

  const removeRow = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof DraftItem, value: string) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        if (field === "productId") return { ...item, productId: value, variantId: "" };
        return { ...item, [field]: value };
      })
    );
  };

  const getVariantsForProduct = (productId: string) =>
    mockProducts.find((p) => p.id === productId)?.variants ?? [];

  const isValid =
    supplier &&
    items.every((item) => item.productId && item.variantId && parseInt(item.quantity) > 0);

  const handleSubmit = () => {
    if (!isValid) return;

    const orderNumber = `INB-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`;

    const inboundItems: InboundItem[] = items.map((draft, i) => {
      const product = mockProducts.find((p) => p.id === draft.productId)!;
      const variant = product.variants.find((v) => v.id === draft.variantId)!;
      return {
        id: `ii-new-${Date.now()}-${i}`,
        productId: product.id,
        productName: product.name,
        variantId: variant.id,
        color: variant.color,
        size: variant.size,
        sku: variant.sku,
        quantity: parseInt(draft.quantity),
        unitCost: variant.unitCost,
      };
    });

    const selectedSupplier = mockSuppliers.find((s) => s.id === supplier);

    const order: InboundOrder = {
      id: `inb-${Date.now()}`,
      orderNumber,
      supplierId: supplier,
      supplierName: selectedSupplier?.name ?? supplier,
      status: "Draft",
      items: inboundItems,
      notes,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onAdd(order);
    setSupplier("");
    setNotes("");
    setItems([{ productId: "", variantId: "", quantity: "" }]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Buat Pesanan Barang Masuk</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Supplier & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Supplier</Label>
              <Select value={supplier} onValueChange={setSupplier}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih supplier" />
                </SelectTrigger>
                <SelectContent>
                {mockSuppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Catatan (opsional)</Label>
              <Textarea
                placeholder="Contoh: Restock bulanan..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={1}
                className="resize-none"
              />
            </div>
          </div>

          {/* Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Daftar Barang</Label>
              <Button type="button" variant="outline" size="sm" onClick={addRow} className="gap-1 text-xs">
                <Plus className="h-3 w-3" /> Tambah Baris
              </Button>
            </div>

            {items.map((item, index) => {
              const variants = getVariantsForProduct(item.productId);
              const selectedVariant = variants.find((v) => v.id === item.variantId);

              return (
                <div key={index} className="grid grid-cols-[1fr_1fr_80px_36px] gap-2 items-end">
                  <div className="space-y-1">
                    {index === 0 && <Label className="text-xs text-muted-foreground">Produk</Label>}
                    <Select value={item.productId} onValueChange={(v) => updateItem(index, "productId", v)}>
                      <SelectTrigger className="text-sm">
                        <SelectValue placeholder="Pilih produk" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockProducts.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    {index === 0 && <Label className="text-xs text-muted-foreground">Varian</Label>}
                    <Select
                      value={item.variantId}
                      onValueChange={(v) => updateItem(index, "variantId", v)}
                      disabled={!item.productId}
                    >
                      <SelectTrigger className="text-sm">
                        <SelectValue placeholder="Pilih varian" />
                      </SelectTrigger>
                      <SelectContent>
                        {variants.map((v) => (
                          <SelectItem key={v.id} value={v.id}>
                            {v.color} — {v.size} ({v.sku})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    {index === 0 && <Label className="text-xs text-muted-foreground">Qty</Label>}
                    <Input
                      type="number"
                      placeholder="0"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, "quantity", e.target.value)}
                      className="text-sm"
                    />
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeRow(index)}
                    disabled={items.length <= 1}
                    className="h-9 w-9 p-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={handleSubmit} disabled={!isValid}>
            Simpan sebagai Draft
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
