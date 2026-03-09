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
import { useProductUnits } from "@/lib/store";
import type { ProductUnit } from "@/lib/types";
import { Plus, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ManageUnitsDialog({ open, onOpenChange }: Props) {
  const [units, setUnits] = useProductUnits();
  const [newUnit, setNewUnit] = useState("");

  const handleAddUnit = () => {
    if (!newUnit.trim()) return;

    const unit: ProductUnit = {
      id: `unit-${Date.now()}`,
      name: newUnit.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setUnits(prev => [unit, ...prev]);
    setNewUnit("");
  };

  const handleDeleteUnit = (id: string) => {
    setUnits(prev => prev.filter(u => u.id !== id));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Kelola Unit Produk</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="flex gap-2">
            <div className="flex-1 space-y-2">
              <Label>Tambah Unit Baru</Label>
              <Input
                placeholder="Nama unit..."
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddUnit()}
              />
            </div>
            <div className="self-end">
              <Button 
                onClick={handleAddUnit} 
                disabled={!newUnit.trim()}
                size="icon"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Unit Saat Ini ({units.length})</Label>
            <div className="max-h-48 overflow-y-auto space-y-1 border rounded-md p-2">
              {units.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Belum ada unit
                </p>
              ) : (
                units.map((unit) => (
                  <div key={unit.id} className="flex items-center justify-between py-2 px-3 bg-muted/30 rounded-md">
                    <span className="text-sm font-medium">{unit.name}</span>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus Unit</AlertDialogTitle>
                          <AlertDialogDescription>
                            Yakin ingin menghapus unit "{unit.name}"? Tindakan ini tidak dapat dibatalkan.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDeleteUnit(unit.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Hapus
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}