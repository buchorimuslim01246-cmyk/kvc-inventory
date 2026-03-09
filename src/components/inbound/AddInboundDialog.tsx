import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { formatRupiah } from "@/lib/calculations";
import type { InboundOrder, InboundItem } from "@/lib/types";
import { useSuppliers, useProducts } from "@/lib/store";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (order: InboundOrder) => void;
}

interface DraftItem {
  productId: string;
  quantity: string;
}

export default function AddInboundDialog({ open, onOpenChange, onAdd }: Props) {
  const [suppliers] = useSuppliers();
  const [products] = useProducts();
  const [supplier, setSupplier] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<DraftItem[]>([{ productId: "", quantity: "" }]);

  const addRow = () => setItems((prev) => [...prev, { productId: "", quantity: "" }]);
  const removeRow = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };
  const updateItem = (index: number, field: keyof DraftItem, value: string) => {
    setItems((prev) => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
  };

  const isValid = supplier && items.every((item) => item.productId && parseInt(item.quantity) > 0);

  const handleSubmit = () => {
    if (!isValid) return;
    const selectedSupplier = suppliers.find((s) => s.id === supplier);
    const orderNumber = `INB-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`;

    const inboundItems: InboundItem[] = items.map((draft, i) => {
      const product = products.find((p) => p.id === draft.productId)!;
      return {
        id: `ii-new-${Date.now()}-${i}`,
        productId: product.id,
        alias: product.alias,
        sku: product.sku,
        unit: product.unit,
        quantity: parseInt(draft.quantity),
        unitCost: product.buyPrice,
      };
    });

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
    setSupplier(""); setNotes("");
    setItems([{ productId: "", quantity: "" }]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Buat Pesanan Barang Masuk</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Supplier</Label>
              <Select value={supplier} onValueChange={setSupplier}>
                <SelectTrigger><SelectValue placeholder="Pilih supplier" /></SelectTrigger>
                <SelectContent>
                  {suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Catatan (opsional)</Label>
              <Textarea placeholder="Contoh: Restock bulanan..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={1} className="resize-none" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Daftar Barang</Label>
              <Button type="button" variant="outline" size="sm" onClick={addRow} className="gap-1 text-xs">
                <Plus className="h-3 w-3" /> Tambah Baris
              </Button>
            </div>
            {items.map((item, index) => {
              const product = products.find((p) => p.id === item.productId);
              return (
                <div key={index} className="grid grid-cols-[1fr_80px_80px_36px] gap-2 items-end">
                  <div className="space-y-1">
                    {index === 0 && <Label className="text-xs text-muted-foreground">Produk</Label>}
                    <Select value={item.productId} onValueChange={(v) => updateItem(index, "productId", v)}>
                      <SelectTrigger className="text-sm"><SelectValue placeholder="Pilih produk" /></SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.alias} ({p.unit})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    {index === 0 && <Label className="text-xs text-muted-foreground">Qty</Label>}
                    <Input type="number" placeholder="0" min="1" value={item.quantity} onChange={(e) => updateItem(index, "quantity", e.target.value)} className="text-sm" />
                  </div>
                  <div className="space-y-1">
                    {index === 0 && <Label className="text-xs text-muted-foreground">H.Beli</Label>}
                    <div className="h-9 flex items-center text-xs text-muted-foreground px-1">
                      {product ? formatRupiah(product.buyPrice) : "-"}
                    </div>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeRow(index)} disabled={items.length <= 1} className="h-9 w-9 p-0 text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={handleSubmit} disabled={!isValid}>Simpan sebagai Draft</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
