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
import type { Product } from "@/lib/types";
import { useProducts, useProductCategories, useProductUnits } from "@/lib/store";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (product: Product) => void;
  editProduct?: Product | null;
}

export default function AddProductDialog({ open, onOpenChange, onSave, editProduct }: Props) {
  const [products] = useProducts();
  const [categories] = useProductCategories();
  const [units] = useProductUnits();
  const [sku, setSku] = useState("");
  const [itemName, setItemName] = useState("");
  const [alias, setAlias] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");

  const isEdit = !!editProduct;

  useEffect(() => {
    if (open && editProduct) {
      setSku(editProduct.sku);
      setItemName(editProduct.itemName);
      setAlias(editProduct.alias);
      setCategory(editProduct.category);
      setUnit(editProduct.unit);
      setBuyPrice(editProduct.buyPrice > 0 ? String(editProduct.buyPrice) : "");
      setSellPrice(editProduct.sellPrice > 0 ? String(editProduct.sellPrice) : "");
    } else if (open && !editProduct) {
      const nextNumber = products.length + 1;
      setSku(`IT${String(nextNumber).padStart(5, '0')}`);
      setItemName(""); setAlias(""); setCategory(""); setUnit("");
      setBuyPrice(""); setSellPrice("");
    }
  }, [open, editProduct, products.length]);

  const handleSubmit = () => {
    if (!alias.trim() || !category || !unit) return;

    const product: Product = {
      id: editProduct?.id || `prod-${Date.now()}`,
      sku: sku,
      itemName: itemName.trim(),
      alias: alias.trim(),
      category,
      unit,
      buyPrice: parseInt(buyPrice) || 0,
      sellPrice: parseInt(sellPrice) || 0,
      stockBalance: editProduct?.stockBalance ?? 0,
      createdAt: editProduct?.createdAt || new Date().toISOString().slice(0, 10),
    };

    onSave(product);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Produk" : "Tambah Produk Baru"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>SKU</Label>
              <Input placeholder="IT00001" value={sku} readOnly className="font-mono bg-muted/50" />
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
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Unit *</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger><SelectValue placeholder="Pilih unit" /></SelectTrigger>
                <SelectContent>
                  {units.map((u) => (
                    <SelectItem key={u.id} value={u.name}>{u.name}</SelectItem>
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
          <Button onClick={handleSubmit} disabled={!alias.trim() || !category || !unit}>
            {isEdit ? "Simpan Perubahan" : "Simpan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
