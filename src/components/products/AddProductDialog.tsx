import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PRODUCT_CATEGORIES, UNITS } from "@/lib/types";
import type { Product } from "@/lib/types";
import { useProducts } from "@/lib/store";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (product: Product) => void;
}

export default function AddProductDialog({ open, onOpenChange, onAdd }: Props) {
  const [products] = useProducts();
  const [sku, setSku] = useState("");
  const [itemName, setItemName] = useState("");
  const [alias, setAlias] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");

  // Auto-generate SKU when dialog opens
  useEffect(() => {
    if (open) {
      const nextNumber = products.length + 1;
      const generatedSku = `IT${String(nextNumber).padStart(5, '0')}`;
      setSku(generatedSku);
    }
  }, [open, products.length]);

  const handleSubmit = () => {
    if (!alias.trim() || !category || !unit) return;

    const product: Product = {
      id: `prod-${Date.now()}`,
      sku: sku.trim() || `IT${String(Date.now()).slice(-5)}`,
      itemName: itemName.trim(),
      alias: alias.trim(),
      category: category as Product["category"],
      unit,
      buyPrice: parseInt(buyPrice) || 0,
      sellPrice: parseInt(sellPrice) || 0,
      stockBalance: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onAdd(product);
    setSku(""); setItemName(""); setAlias(""); setCategory(""); setUnit("");
    setBuyPrice(""); setSellPrice("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tambah Produk Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>SKU</Label>
              <Input placeholder="IT00001" value={sku} onChange={(e) => setSku(e.target.value)} className="font-mono" />
            </div>
            <div className="space-y-2">
              <Label>Alias / Nama Singkat *</Label>
              <Input placeholder="Contoh: Bawang Bombay" value={alias} onChange={(e) => setAlias(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Nama Item Lengkap</Label>
            <Input placeholder="Contoh: Vegetables _ ONION Large/Bombay LOCAL 1KG (KG)" value={itemName} onChange={(e) => setItemName(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Kategori *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                <SelectContent>
                  {PRODUCT_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Unit *</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger><SelectValue placeholder="Pilih unit" /></SelectTrigger>
                <SelectContent>
                  {UNITS.map((u) => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Harga Beli (Rp)</Label>
              <Input type="number" placeholder="0" value={buyPrice} onChange={(e) => setBuyPrice(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Harga Jual (Rp)</Label>
              <Input type="number" placeholder="0" value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={handleSubmit} disabled={!alias.trim() || !category || !unit}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
