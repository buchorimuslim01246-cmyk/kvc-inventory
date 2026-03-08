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
import { COLORS, SIZES, type Variant } from "@/lib/mock-data";
import { Pencil, RotateCcw } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
  productAlias?: string;
  onAdd: (variant: Variant) => void;
}

function generateSku(prefix: string, color: string, size: string) {
  const c = color.slice(0, 3).toUpperCase().replace(/\s/g, "");
  const s = size.replace(/\s/g, "");
  return [prefix.toUpperCase(), c, s].filter(Boolean).join("-");
}

export default function AddVariantDialog({ open, onOpenChange, productName, productAlias, onAdd }: Props) {
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [stock, setStock] = useState("");
  const [cost, setCost] = useState("");
  const [sku, setSku] = useState("");
  const [skuManual, setSkuManual] = useState(false);

  const prefix = productAlias || productName.slice(0, 3);

  // Auto-generate SKU when color/size change (unless manual mode)
  useEffect(() => {
    if (!skuManual && color && size) {
      setSku(generateSku(prefix, color, size));
    }
  }, [color, size, prefix, skuManual]);

  const handleSubmit = () => {
    if (!color || !size || !sku.trim()) return;

    const variant: Variant = {
      id: `var-${Date.now()}`,
      color,
      size,
      sku: sku.trim(),
      stockQuantity: parseInt(stock) || 0,
      unitCost: parseInt(cost) || 0,
    };

    onAdd(variant);
    setColor("");
    setSize("");
    setStock("");
    setCost("");
    setSku("");
    setSkuManual(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Varian</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Warna</Label>
              <Select value={color} onValueChange={setColor}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih warna" />
                </SelectTrigger>
                <SelectContent>
                  {COLORS.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Ukuran</Label>
              <Select value={size} onValueChange={setSize}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih ukuran" />
                </SelectTrigger>
                <SelectContent>
                  {SIZES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* SKU field */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>SKU</Label>
              {skuManual ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs gap-1 text-muted-foreground"
                  onClick={() => {
                    setSkuManual(false);
                    if (color && size) setSku(generateSku(prefix, color, size));
                  }}
                >
                  <RotateCcw className="h-3 w-3" /> Auto
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs gap-1 text-muted-foreground"
                  onClick={() => setSkuManual(true)}
                >
                  <Pencil className="h-3 w-3" /> Edit Manual
                </Button>
              )}
            </div>
            <Input
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              disabled={!skuManual}
              placeholder={color && size ? generateSku(prefix, color, size) : "Pilih warna & ukuran dulu"}
              className="font-mono text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Stok Awal</Label>
              <Input
                type="number"
                placeholder="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Harga Beli (Rp)</Label>
              <Input
                type="number"
                placeholder="0"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={handleSubmit} disabled={!color || !size || !sku.trim()}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
