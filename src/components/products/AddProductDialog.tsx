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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, type Product } from "@/lib/mock-data";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (product: Product) => void;
}

export default function AddProductDialog({ open, onOpenChange, onAdd }: Props) {
  const [name, setName] = useState("");
  const [aliasName, setAliasName] = useState("");
  const [category, setCategory] = useState("");

  const handleSubmit = () => {
    if (!name.trim() || !category) return;

    const product: Product = {
      id: `prod-${Date.now()}`,
      name: name.trim(),
      aliasName: aliasName.trim(),
      category,
      variants: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onAdd(product);
    setName("");
    setAliasName("");
    setCategory("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Produk Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="product-name">Nama Produk</Label>
            <Input
              id="product-name"
              placeholder="Contoh: Gamis Aisyah Premium"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-alias">Alias / Nama Singkat</Label>
            <Input
              id="product-alias"
              placeholder="Contoh: GAP"
              value={aliasName}
              onChange={(e) => setAliasName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Kategori</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim() || !category}>
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
