import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { type Warehouse } from "@/lib/warehouse-data";
import { useWarehouses } from "@/lib/store";
import { Plus, Search, Warehouse as WarehouseIcon, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const typeColors: Record<string, string> = {
  Utama: "bg-primary/10 text-primary",
  Transit: "bg-blue-500/10 text-blue-600",
  Retur: "bg-warning/10 text-warning",
  Isolasi: "bg-destructive/10 text-destructive",
};

export default function Warehouses() {
  const [search, setSearch] = useState("");
  const [warehouses, setWarehouses] = useWarehouses();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", address: "", type: "Utama" as Warehouse["type"], notes: "" });

  const filtered = warehouses.filter(
    (w) => w.name.toLowerCase().includes(search.toLowerCase()) || w.code.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    if (!form.name || !form.code) return;
    const newWh: Warehouse = {
      id: `wh-${Date.now()}`,
      ...form,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setWarehouses((prev) => [newWh, ...prev]);
    setDialogOpen(false);
    setForm({ name: "", code: "", address: "", type: "Utama", notes: "" });
    toast({ title: "🏭 Gudang ditambahkan", description: `${newWh.name} berhasil ditambahkan` });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-header">Manajemen Gudang</h1>
            <p className="page-subheader mt-1">Kelola lokasi penyimpanan barang</p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Tambah Gudang
          </Button>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Cari gudang..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((wh, i) => (
            <div key={wh.id} className="stat-card space-y-3" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-primary">
                    <WarehouseIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{wh.name}</h3>
                    <p className="text-xs font-mono text-muted-foreground">{wh.code}</p>
                  </div>
                </div>
                <Badge className={`text-[10px] border-0 ${typeColors[wh.type] || ""}`}>{wh.type}</Badge>
              </div>
              <div className="flex items-start gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>{wh.address}</span>
              </div>
              {wh.notes && <p className="text-xs text-muted-foreground italic">"{wh.notes}"</p>}
            </div>
          ))}
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tambah Gudang Baru</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Nama Gudang</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>Kode</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="WH-XXX" /></div>
            </div>
            <div><Label>Tipe</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as Warehouse["type"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Utama">Utama</SelectItem>
                  <SelectItem value="Transit">Transit</SelectItem>
                  <SelectItem value="Retur">Retur</SelectItem>
                  <SelectItem value="Isolasi">Isolasi</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Alamat</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <div><Label>Catatan</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          </div>
          <DialogFooter><Button onClick={handleAdd}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
