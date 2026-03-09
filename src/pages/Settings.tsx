import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Upload, AlertTriangle, RotateCcw, Settings2, Tags } from "lucide-react";
import { toast } from "sonner";
import { useRef } from "react";
import { resetAllToSeed } from "@/lib/store";
import ManageCategoriesDialog from "@/components/settings/ManageCategoriesDialog";
import ManageUnitsDialog from "@/components/settings/ManageUnitsDialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const STORAGE_PREFIX = "kvc_";
const STORE_KEYS = [
  "products", "suppliers", "customers", "inboundOrders", "deliveryOrders",
  "opnameSessions", "returns", "transfers", "adjustments", "warehouses",
  "productCategories", "productUnits",
];

export default function Settings() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categoriesDialogOpen, setCategoriesDialogOpen] = useState(false);
  const [unitsDialogOpen, setUnitsDialogOpen] = useState(false);

  const handleBackup = () => {
    const backup: Record<string, unknown> = {};
    STORE_KEYS.forEach((key) => {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      if (raw) {
        try { backup[key] = JSON.parse(raw); } catch { backup[key] = raw; }
      }
    });

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const date = new Date().toISOString().slice(0, 10);
    a.download = `backup_sdx_supply_${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup berhasil diunduh");
  };

  const handleRestore = () => {
    fileInputRef.current?.click();
  };

  const processRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (typeof data !== "object" || data === null) throw new Error("Format tidak valid");

        let restored = 0;
        STORE_KEYS.forEach((key) => {
          if (data[key]) {
            localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data[key]));
            restored++;
          }
        });

        toast.success(`Restore berhasil! ${restored} koleksi data dipulihkan. Halaman akan di-refresh.`);
        setTimeout(() => window.location.reload(), 1500);
      } catch {
        toast.error("File tidak valid. Pastikan file JSON backup yang benar.");
      }
    };
    reader.readAsText(file);
    // Reset input agar file yang sama bisa dipilih ulang
    e.target.value = "";
  };

  const handleReset = () => {
    resetAllToSeed();
    toast.success("Data berhasil di-reset ke data awal. Halaman akan di-refresh.");
    setTimeout(() => window.location.reload(), 1500);
  };

  return (
    <AppLayout>
      <div className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" /> Master Data
            </CardTitle>
            <CardDescription>
              Kelola kategori dan unit produk untuk sistem inventaris.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-3">
              <Button 
                onClick={() => setCategoriesDialogOpen(true)}
                variant="outline"
              >
                <Tags className="h-4 w-4 mr-2" /> 
                Kelola Kategori
              </Button>
              <Button 
                onClick={() => setUnitsDialogOpen(true)}
                variant="outline"
              >
                <Settings2 className="h-4 w-4 mr-2" /> 
                Kelola Unit
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" /> Backup Data
            </CardTitle>
            <CardDescription>
              Unduh seluruh data aplikasi dalam format JSON. File ini bisa digunakan untuk memulihkan data di kemudian hari.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleBackup}>
              <Download className="h-4 w-4 mr-2" /> Unduh Backup (.json)
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" /> Restore Data
            </CardTitle>
            <CardDescription>
              Pulihkan data dari file backup JSON. Data saat ini akan ditimpa dengan data dari file backup.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>Restore akan menimpa semua data yang ada. Disarankan untuk melakukan backup terlebih dahulu.</span>
            </div>
            <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={processRestore} />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Upload className="h-4 w-4 mr-2" /> Restore dari File
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Konfirmasi Restore</AlertDialogTitle>
                  <AlertDialogDescription>
                    Semua data saat ini akan ditimpa dengan data dari file backup. Tindakan ini tidak bisa dibatalkan. Lanjutkan?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction onClick={handleRestore}>Ya, Restore</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5" /> Reset Data Seeding
            </CardTitle>
            <CardDescription>
              Kembalikan semua data ke kondisi awal (data contoh bawaan aplikasi). Semua perubahan yang pernah dilakukan akan hilang.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>Reset akan menghapus semua data dan menggantinya dengan data contoh bawaan. Tindakan ini tidak bisa dibatalkan.</span>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <RotateCcw className="h-4 w-4 mr-2" /> Reset ke Data Awal
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Konfirmasi Reset</AlertDialogTitle>
                  <AlertDialogDescription>
                    Semua data akan dihapus dan dikembalikan ke data contoh bawaan aplikasi. Tindakan ini tidak bisa dibatalkan. Lanjutkan?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction onClick={handleReset}>Ya, Reset</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>

      <ManageCategoriesDialog 
        open={categoriesDialogOpen} 
        onOpenChange={setCategoriesDialogOpen} 
      />
      <ManageUnitsDialog 
        open={unitsDialogOpen} 
        onOpenChange={setUnitsDialogOpen} 
      />
    </AppLayout>
  );
}
