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
import { useProducts, useWarehouses } from "@/lib/store";
import type { StockAdjustment, AdjustmentItem, AdjustmentType } from "@/lib/transfer-data";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (adjustment: StockAdjustment) => void;
}

interface DraftItem {
  productId: string;
  quantity: string;
  reason: string;
}

export default function AddAdjustmentDialog({ open, onOpenChange, onAdd }: Props) {
  const [products] = useProducts();
  const [warehouses] = useWarehouses();
  const [warehouseId, setWarehouseId] = useState("");
  const [adjType, setAdjType] = useState<AdjustmentType>("Pengurangan");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<DraftItem[]>([{ productId: "", quantity: "", reason: "" }]);

  const addRow = () => setItems((prev) => [...prev, { productId: "", quantity: "", reason: "" }]);
  const removeRow = (i: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== i));
  };
  const updateItem = (i: number, field: keyof DraftItem, value: string) => {
    setItems((prev) => prev.map((item, idx) => idx === i ? { ...item, [field]: value } : item));
  };

  const isValid = warehouseId && items.every((item) => item.productId && parseInt(item.quantity) > 0);

  const handleSubmit = () => {
    if (!isValid) return;
    const warehouse = warehouses.find((w) => w.id === warehouseId);
    const adjustmentNumber = `ADJ-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`;

    const adjItems: AdjustmentItem[] = items.map((draft, i) => {
      const product = products.find((p) => p.id === draft.productId)!;
      return {
        id: `ai-new-${Date.now()}-${i}`,
        productId: product.id,
        alias: product.alias,
        sku: product.sku,
        unit: product.unit,
        quantity: parseInt(draft.quantity),
        reason: draft.reason,
      };
    });

    const adjustment: StockAdjustment = {
      id: `adj-${Date.now()}`,
      adjustmentNumber,
      warehouseId,
      warehouseName: warehouse?.name ?? warehouseId,
      type: adjType,
      items: adjItems,
      notes,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onAdd(adjustment);
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setWarehouseId("");
    setAdjType("Pengurangan");
    setNotes("");
    setItems([{ productId: "", quantity: "", reason: "" }]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Buat Adjustment Stok Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Gudang</Label>
              <Select value={warehouseId} onValueChange={setWarehouseId}>
                <SelectTrigger><SelectValue placeholder="Pilih gudang" /></SelectTrigger>
                <SelectContent>
                  {warehouses.map((w) => (
                    <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tipe Adjustment</Label>
              <Select value={adjType} onValueChange={(v) => setAdjType(v as AdjustmentType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Penambahan">Penambahan</SelectItem>
                  <SelectItem value="Pengurangan">Pengurangan</SelectItem>
                  <SelectItem value="Isolasi">Isolasi</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Catatan (opsional)</Label>
            <Textarea placeholder="Contoh: Koreksi stok setelah opname..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="resize-none" />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Daftar Barang</Label>
              <Button type="button" variant="outline" size="sm" onClick={addRow} className="gap-1 text-xs">
                <Plus className="h-3 w-3" /> Tambah Baris
              </Button>
            </div>
            {items.map((item, index) => {
              return (
                <div key={index} className="grid grid-cols-[1fr_70px_1fr_36px] gap-2 items-end">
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
                    {index === 0 && <Label className="text-xs text-muted-foreground">Alasan</Label>}
                    <Input placeholder="Contoh: Rusak/expired" value={item.reason} onChange={(e) => updateItem(index, "reason", e.target.value)} className="text-sm" />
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
          <Button onClick={handleSubmit} disabled={!isValid}>Simpan Adjustment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
