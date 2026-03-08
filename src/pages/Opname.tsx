import { useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import {
  mockOpnameSessions,
  mockProducts,
  getOpnameDiscrepancies,
  getOpnameTotalItems,
  getOpnameCountedItems,
  type OpnameSession,
  type OpnameStatus,
  type OpnameItem,
} from "@/lib/mock-data";
import { Plus, Search, BarChart3, ChevronRight, Clock, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const statusConfig: Record<OpnameStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  "Dalam Proses": { label: "Dalam Proses", className: "bg-primary/10 text-primary", icon: Clock },
  "Menunggu Approval": { label: "Menunggu Approval", className: "bg-warning/10 text-warning", icon: AlertTriangle },
  "Disetujui": { label: "Disetujui", className: "bg-success/10 text-success", icon: CheckCircle2 },
  "Ditolak": { label: "Ditolak", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function Opname() {
  const [search, setSearch] = useState("");
  const [sessions, setSessions] = useState<OpnameSession[]>(mockOpnameSessions);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newNotes, setNewNotes] = useState("");

  const filtered = sessions.filter(
    (s) =>
      s.sessionNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.notes.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = () => {
    const weekNum = Math.ceil((new Date().getTime() - new Date(new Date().getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
    const sessionNumber = `OPN-${new Date().getFullYear()}-W${weekNum}`;

    // Build items from all current product variants
    const items: OpnameItem[] = mockProducts.flatMap((p) =>
      p.variants.map((v) => ({
        id: `oi-new-${v.id}-${Date.now()}`,
        productId: p.id,
        productName: p.name,
        variantId: v.id,
        color: v.color,
        size: v.size,
        sku: v.sku,
        systemStock: v.stockQuantity,
        physicalStock: null,
      }))
    );

    const session: OpnameSession = {
      id: `opn-${Date.now()}`,
      sessionNumber,
      status: "Dalam Proses",
      createdAt: new Date().toISOString().slice(0, 10),
      notes: newNotes,
      items,
    };

    setSessions((prev) => [session, ...prev]);
    setNewNotes("");
    setDialogOpen(false);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-header">Stock Opname</h1>
            <p className="page-subheader mt-1">Hitung fisik mingguan & penyesuaian stok</p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Mulai Opname Baru
          </Button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari sesi opname..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Session List */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <BarChart3 className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">Tidak ada sesi opname ditemukan</p>
            </div>
          )}

          {filtered.map((session, i) => {
            const status = statusConfig[session.status];
            const StatusIcon = status.icon;
            const discrepancies = getOpnameDiscrepancies(session);
            const counted = getOpnameCountedItems(session);
            const total = getOpnameTotalItems(session);

            return (
              <Link
                key={session.id}
                to={`/opname/${session.id}`}
                className="stat-card flex items-center gap-4 cursor-pointer group"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted text-primary shrink-0">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-foreground">{session.sessionNumber}</h3>
                    <Badge className={`text-[10px] ${status.className} border-0 gap-1`}>
                      <StatusIcon className="h-3 w-3" />
                      {status.label}
                    </Badge>
                    {discrepancies.length > 0 && (
                      <Badge variant="outline" className="text-[10px] text-warning border-warning/30">
                        {discrepancies.length} selisih
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {counted}/{total} varian dihitung · {session.notes || "—"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {session.createdAt}
                    {session.approvedAt && ` · Disetujui: ${session.approvedAt}`}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Mulai Opname Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Semua {mockProducts.reduce((s, p) => s + p.variants.length, 0)} varian akan dimasukkan ke sesi opname ini untuk dihitung secara fisik.
            </p>
            <div className="space-y-2">
              <Label>Catatan (opsional)</Label>
              <Textarea
                placeholder="Contoh: Opname mingguan rutin..."
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleCreate}>Mulai Opname</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
