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
import { formatRupiah } from "@/lib/mock-data";
import { useSuppliers, useCustomers, useProducts } from "@/lib/store";
import type { ReturnOrder, ReturnItem, ReturnType } from "@/lib/return-data";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (order: ReturnOrder) => void;
}

interface DraftItem {
  productId: string;
  quantity: string;
}

export default function AddReturnDialog({ open, onOpenChange, onAdd }: Props) {
  const [suppliers] = useSuppliers();
  const [customers] = useCustomers();
  const [products] = useProducts();
  const [returnType, setReturnType] = useState<ReturnType>("Supplier");
  const [contactId, setContactId] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [reason, setReason] = useState("");
  const [items, setItems] = useState<DraftItem[]>([{ productId: "", quantity: "" }]);

  const contacts = returnType === "Supplier" ? suppliers : customers;

  const addRow = () => setItems((prev) => [...prev, { productId: "", quantity: "" }]);
  const removeRow = (i: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== i));
  };
  const updateItem = (i: number, field: keyof DraftItem, value: string) => {
    setItems((prev) => prev.map((item, idx) => idx === i ? { ...item, [field]: value } : item));
  };

  const isValid = contactId && reason && items.every((item) => item.productId && parseInt(item.quantity) > 0);

  const handleSubmit = () => {
    if (!isValid) return;
    const contact = contacts.find((c) => c.id === contactId);
    const returnNumber = `RTN-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`;

    const returnItems: ReturnItem[] = items.map((draft, i) => {
      const product = products.find((p) => p.id === draft.productId)!;
      return {
        id: `ri-new-${Date.now()}-${i}`,
        productId: product.id,
        alias: product.alias,
        sku: product.sku,
        unit: product.unit,
        quantity: parseInt(draft.quantity),
        unitPrice: returnType === "Supplier" ? product.buyPrice : product.sellPrice,
      };
    });

    const order: ReturnOrder = {
      id: `ret-${Date.now()}`,
      returnNumber,
      type: returnType,
      referenceNumber: referenceNumber || "-",
      contactId,
      contactName: contact?.name ?? contactId,
      status: "Draft",
      reason,
      items: returnItems,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onAdd(order);
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setReturnType("Supplier");
    setContactId("");
    setReferenceNumber("");
    setReason("");
    setItems([{ productId: "", quantity: "" }]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Buat Retur Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipe Retur</Label>
              <Select value={returnType} onValueChange={(v) => { setReturnType(v as ReturnType); setContactId(""); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Supplier">Retur ke Supplier</SelectItem>
                  <SelectItem value="Customer">Retur dari Customer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{returnType === "Supplier" ? "Supplier" : "Customer"}</Label>
              <Select value={contactId} onValueChange={setContactId}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${returnType.toLowerCase()}`} /></SelectTrigger>
                <SelectContent>
                  {contacts.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>No. Referensi (opsional)</Label>
              <Input placeholder="Contoh: INB-2024-001 atau DO-2024-001" value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Alasan Retur</Label>
              <Textarea placeholder="Contoh: Barang rusak saat pengiriman..." value={reason} onChange={(e) => setReason(e.target.value)} rows={1} className="resize-none" />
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
                    {index === 0 && <Label className="text-xs text-muted-foreground">Harga</Label>}
                    <div className="h-9 flex items-center text-xs text-muted-foreground px-1">
                      {product ? formatRupiah(returnType === "Supplier" ? product.buyPrice : product.sellPrice) : "-"}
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
