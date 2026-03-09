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
import type { DeliveryOrder, DOItem } from "@/lib/types";
import { useCustomers, useProducts } from "@/lib/store";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (order: DeliveryOrder) => void;
}

interface DraftItem {
  productId: string;
  quantity: string;
}

export default function AddDODialog({ open, onOpenChange, onAdd }: Props) {
  const [customers] = useCustomers();
  const [products] = useProducts();
  const [customerId, setCustomerId] = useState("");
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

  const isValid = customerId && items.every((item) => item.productId && parseInt(item.quantity) > 0);

  const handleSubmit = () => {
    if (!isValid) return;
    const customer = customers.find((c) => c.id === customerId)!;
    const doNumber = `DO-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`;

    const doItems: DOItem[] = items.map((draft, i) => {
      const product = products.find((p) => p.id === draft.productId)!;
      return {
        id: `di-new-${Date.now()}-${i}`,
        productId: product.id,
        alias: product.alias,
        sku: product.sku,
        unit: product.unit,
        quantity: parseInt(draft.quantity),
        sellPrice: product.sellPrice,
      };
    });

    const order: DeliveryOrder = {
      id: `do-${Date.now()}`,
      doNumber,
      customerId: customer.id,
      customerName: customer.name,
      customerAddress: customer.address,
      status: "Draft",
      items: doItems,
      notes,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onAdd(order);
    setCustomerId(""); setNotes("");
    setItems([{ productId: "", quantity: "" }]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Buat Delivery Order Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Customer *</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger><SelectValue placeholder="Pilih customer" /></SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name} ({c.alias})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Catatan</Label>
              <Textarea placeholder="Catatan pengiriman..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={1} className="resize-none" />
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
                      <SelectTrigger className="text-sm">
                        <SelectValue placeholder="Pilih produk" />
                      </SelectTrigger>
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
                    {index === 0 && <Label className="text-xs text-muted-foreground">Harga</Label>}
                    <div className="h-9 flex items-center text-sm text-muted-foreground px-2">
                      {product ? formatRupiah(product.sellPrice) : "-"}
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
          <Button onClick={handleSubmit} disabled={!isValid}>Simpan DO</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
