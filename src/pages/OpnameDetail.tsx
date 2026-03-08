import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import {
  mockOpnameSessions,
  getOpnameDiscrepancies,
  getOpnameTotalItems,
  getOpnameCountedItems,
  type OpnameSession,
  type OpnameStatus,
  type OpnameItem,
} from "@/lib/mock-data";
import { ArrowLeft, CheckCircle2, XCircle, Clock, AlertTriangle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const statusConfig: Record<OpnameStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  "Dalam Proses": { label: "Dalam Proses", className: "bg-primary/10 text-primary", icon: Clock },
  "Menunggu Approval": { label: "Menunggu Approval", className: "bg-warning/10 text-warning", icon: AlertTriangle },
  "Disetujui": { label: "Disetujui", className: "bg-success/10 text-success", icon: CheckCircle2 },
  "Ditolak": { label: "Ditolak", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

export default function OpnameDetail() {
  const { id } = useParams<{ id: string }>();
  const initialSession = mockOpnameSessions.find((s) => s.id === id);
  const [session, setSession] = useState<OpnameSession | undefined>(
    initialSession ? { ...initialSession, items: initialSession.items.map((i) => ({ ...i })) } : undefined
  );
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);

  if (!session) {
    return (
      <AppLayout>
        <div className="text-center py-20 text-muted-foreground">
          <p>Sesi opname tidak ditemukan</p>
          <Link to="/opname" className="text-primary underline text-sm mt-2 inline-block">Kembali</Link>
        </div>
      </AppLayout>
    );
  }

  const status = statusConfig[session.status];
  const StatusIcon = status.icon;
  const discrepancies = getOpnameDiscrepancies(session);
  const counted = getOpnameCountedItems(session);
  const total = getOpnameTotalItems(session);
  const allCounted = counted === total;
  const isEditable = session.status === "Dalam Proses";
  const isApprovable = session.status === "Menunggu Approval";

  const updatePhysicalStock = (itemId: string, value: string) => {
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.map((item) =>
          item.id === itemId
            ? { ...item, physicalStock: value === "" ? null : parseInt(value) }
            : item
        ),
      };
    });
  };

  const handleSubmitForApproval = () => {
    setSession((prev) =>
      prev
        ? { ...prev, status: "Menunggu Approval" as OpnameStatus, completedAt: new Date().toISOString().slice(0, 10) }
        : prev
    );
    toast({
      title: "📋 Opname Disubmit",
      description: `${discrepancies.length} selisih ditemukan. Menunggu approval Owner.`,
    });
    setConfirmSubmit(false);
  };

  const handleApprove = () => {
    setSession((prev) =>
      prev
        ? { ...prev, status: "Disetujui" as OpnameStatus, approvedAt: new Date().toISOString().slice(0, 10) }
        : prev
    );

    const adjustments = discrepancies.map(
      (d) => `${d.productName} (${d.color} ${d.size}): ${d.systemStock} → ${d.physicalStock}`
    );

    toast({
      title: "✅ Opname Disetujui",
      description: (
        <div className="space-y-1 text-sm">
          <p className="font-medium">Stok disesuaikan:</p>
          {adjustments.map((a, i) => (
            <p key={i} className="text-muted-foreground">{a}</p>
          ))}
        </div>
      ),
    });
    setConfirmApprove(false);
  };

  const handleReject = () => {
    setSession((prev) =>
      prev ? { ...prev, status: "Ditolak" as OpnameStatus } : prev
    );
    toast({
      title: "Opname Ditolak",
      description: "Sesi ini ditolak. Stok tidak berubah.",
    });
    setConfirmReject(false);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Back + Header */}
        <div>
          <Link
            to="/opname"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="page-header">{session.sessionNumber}</h1>
                <Badge className={`${status.className} border-0 gap-1`}>
                  <StatusIcon className="h-3.5 w-3.5" />
                  {status.label}
                </Badge>
              </div>
              {session.notes && (
                <p className="text-sm text-muted-foreground mt-1 italic">"{session.notes}"</p>
              )}
            </div>

            <div className="flex gap-2">
              {isEditable && (
                <Button
                  onClick={() => setConfirmSubmit(true)}
                  disabled={!allCounted}
                  className="gap-2"
                >
                  <Send className="h-4 w-4" />
                  Submit untuk Approval
                </Button>
              )}
              {isApprovable && (
                <>
                  <Button variant="outline" onClick={() => setConfirmReject(true)}>
                    Tolak
                  </Button>
                  <Button onClick={() => setConfirmApprove(true)} className="gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Setujui & Sesuaikan Stok
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Progress Hitung</p>
            <p className="text-xl font-bold text-foreground">{counted}/{total} varian</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Selisih Ditemukan</p>
            <p className={`text-xl font-bold ${discrepancies.length > 0 ? "text-warning" : "text-success"}`}>
              {discrepancies.length}
            </p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground">Total Adjustment</p>
            <p className="text-xl font-bold text-foreground">
              {discrepancies.reduce((sum, d) => sum + ((d.physicalStock ?? 0) - d.systemStock), 0)} unit
            </p>
          </div>
        </div>

        {/* Discrepancy Alert */}
        {discrepancies.length > 0 && session.status !== "Disetujui" && (
          <div className="rounded-lg border border-warning/30 bg-warning/5 p-4">
            <div className="flex items-center gap-2 text-warning font-medium text-sm mb-2">
              <AlertTriangle className="h-4 w-4" />
              {discrepancies.length} varian memiliki selisih stok
            </div>
            <div className="space-y-1">
              {discrepancies.map((d) => (
                <p key={d.id} className="text-xs text-muted-foreground">
                  {d.productName} ({d.color} {d.size}): Sistem {d.systemStock} → Fisik {d.physicalStock}
                  {" "}
                  <span className={`font-semibold ${(d.physicalStock ?? 0) < d.systemStock ? "text-destructive" : "text-success"}`}>
                    ({(d.physicalStock ?? 0) - d.systemStock > 0 ? "+" : ""}{(d.physicalStock ?? 0) - d.systemStock})
                  </span>
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Items Table */}
        <div className="bg-card rounded-xl border border-border/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Daftar Hitung Fisik</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isEditable ? "Masukkan jumlah fisik untuk setiap varian" : "Hasil penghitungan fisik"}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Produk</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Varian</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">SKU</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Stok Sistem</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Stok Fisik</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Selisih</th>
                </tr>
              </thead>
              <tbody>
                {session.items.map((item) => {
                  const diff = item.physicalStock !== null ? item.physicalStock - item.systemStock : null;
                  const hasDiff = diff !== null && diff !== 0;

                  return (
                    <tr
                      key={item.id}
                      className={`border-b border-border/50 last:border-0 transition-colors ${hasDiff ? "bg-warning/5" : "hover:bg-muted/20"}`}
                    >
                      <td className="py-3 px-4 font-medium text-foreground">{item.productName}</td>
                      <td className="py-3 px-4 text-muted-foreground">{item.color} — {item.size}</td>
                      <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{item.sku}</td>
                      <td className="py-3 px-4 text-right font-semibold text-foreground">{item.systemStock}</td>
                      <td className="py-3 px-4 text-right">
                        {isEditable ? (
                          <Input
                            type="number"
                            min="0"
                            placeholder="—"
                            value={item.physicalStock ?? ""}
                            onChange={(e) => updatePhysicalStock(item.id, e.target.value)}
                            className="w-20 ml-auto text-right text-sm h-8"
                          />
                        ) : (
                          <span className="font-semibold text-foreground">
                            {item.physicalStock ?? "—"}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {diff !== null ? (
                          <span
                            className={`font-bold ${diff === 0 ? "text-success" : diff < 0 ? "text-destructive" : "text-warning"}`}
                          >
                            {diff === 0 ? "✓" : diff > 0 ? `+${diff}` : diff}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dates */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p>Dibuat: {session.createdAt}</p>
          {session.completedAt && <p>Selesai dihitung: {session.completedAt}</p>}
          {session.approvedAt && <p>Disetujui: {session.approvedAt}</p>}
        </div>
      </div>

      {/* Confirm Submit */}
      <AlertDialog open={confirmSubmit} onOpenChange={setConfirmSubmit}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Send className="h-5 w-5 text-primary" />
              Submit Opname untuk Approval?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {discrepancies.length > 0
                ? `Ditemukan ${discrepancies.length} selisih. Owner perlu menyetujui sebelum stok disesuaikan.`
                : "Semua stok cocok. Submit untuk konfirmasi Owner."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmitForApproval}>Ya, Submit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Approve */}
      <AlertDialog open={confirmApprove} onOpenChange={setConfirmApprove}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              Setujui Opname & Sesuaikan Stok?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {discrepancies.length > 0
                ? `${discrepancies.length} varian akan disesuaikan stoknya. Aksi ini akan mengubah stok di sistem.`
                : "Semua stok cocok. Tidak ada perubahan stok."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleApprove}>Ya, Setujui</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Reject */}
      <AlertDialog open={confirmReject} onOpenChange={setConfirmReject}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              Tolak Opname?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Opname akan ditolak dan stok tidak akan berubah. Staff perlu menghitung ulang.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleReject} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Ya, Tolak
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
