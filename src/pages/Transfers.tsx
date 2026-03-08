import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { mockTransfers, mockAdjustments, getTransferTotalQty, getAdjustmentTotalQty, type StockTransfer, type TransferStatus, type StockAdjustment } from "@/lib/transfer-data";
import { ArrowRightLeft, Sliders, FileText, Loader2, CheckCircle2, XCircle, Send, Plus, Minus, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AddTransferDialog from "@/components/transfers/AddTransferDialog";
import AddAdjustmentDialog from "@/components/transfers/AddAdjustmentDialog";

const transferStatusConfig: Record<TransferStatus, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  Draft: { label: "Draft", className: "bg-muted text-muted-foreground", icon: FileText },
  "Dalam Pengiriman": { label: "Dalam Pengiriman", className: "bg-blue-500/10 text-blue-600", icon: Send },
  Diterima: { label: "Diterima", className: "bg-success/10 text-success", icon: CheckCircle2 },
  Dibatalkan: { label: "Dibatalkan", className: "bg-destructive/10 text-destructive", icon: XCircle },
};

const adjTypeConfig = {
  Penambahan: { icon: Plus, className: "bg-success/10 text-success" },
  Pengurangan: { icon: Minus, className: "bg-destructive/10 text-destructive" },
  Isolasi: { icon: ShieldAlert, className: "bg-warning/10 text-warning" },
};

export default function Transfers() {
  const [tab, setTab] = useState("transfers");
  const [transfers, setTransfers] = useState<StockTransfer[]>(mockTransfers);
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>(mockAdjustments);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showAdjustment, setShowAdjustment] = useState(false);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-header">Transfer & Adjustment</h1>
            <p className="page-subheader mt-1">Kelola perpindahan dan penyesuaian stok antar gudang</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAdjustment(true)} className="gap-1.5">
              <Sliders className="h-4 w-4" /> Adjustment
            </Button>
            <Button onClick={() => setShowTransfer(true)} className="gap-1.5">
              <Plus className="h-4 w-4" /> Transfer Baru
            </Button>
          </div>
        </div>

        <AddTransferDialog open={showTransfer} onOpenChange={setShowTransfer} onAdd={(tf) => setTransfers((prev) => [tf, ...prev])} />
        <AddAdjustmentDialog open={showAdjustment} onOpenChange={setShowAdjustment} onAdd={(adj) => setAdjustments((prev) => [adj, ...prev])} />

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="transfers" className="gap-1.5"><ArrowRightLeft className="h-3.5 w-3.5" />Transfer</TabsTrigger>
            <TabsTrigger value="adjustments" className="gap-1.5"><Sliders className="h-3.5 w-3.5" />Adjustment</TabsTrigger>
          </TabsList>

          <TabsContent value="transfers" className="space-y-3 mt-4">
            {mockTransfers.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <ArrowRightLeft className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">Tidak ada transfer</p>
              </div>
            )}
            {mockTransfers.map((tf, i) => {
              const status = transferStatusConfig[tf.status];
              const StatusIcon = status.icon;
              return (
                <div key={tf.id} className="stat-card space-y-2" style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-primary">
                        <ArrowRightLeft className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{tf.transferNumber}</h3>
                        <p className="text-xs text-muted-foreground">{tf.createdAt}</p>
                      </div>
                    </div>
                    <Badge className={`text-[10px] border-0 gap-1 ${status.className}`}><StatusIcon className="h-3 w-3" />{status.label}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{tf.fromWarehouseName}</span> → <span className="font-medium text-foreground">{tf.toWarehouseName}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{tf.items.length} item · {getTransferTotalQty(tf)} unit</p>
                  {tf.notes && <p className="text-xs text-muted-foreground italic">"{tf.notes}"</p>}
                </div>
              );
            })}
          </TabsContent>

          <TabsContent value="adjustments" className="space-y-3 mt-4">
            {mockAdjustments.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Sliders className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p className="text-sm">Tidak ada adjustment</p>
              </div>
            )}
            {mockAdjustments.map((adj, i) => {
              const typeConf = adjTypeConfig[adj.type];
              const TypeIcon = typeConf.icon;
              return (
                <div key={adj.id} className="stat-card space-y-2" style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${typeConf.className}`}>
                        <TypeIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{adj.adjustmentNumber}</h3>
                        <p className="text-xs text-muted-foreground">{adj.createdAt}</p>
                      </div>
                    </div>
                    <Badge className={`text-[10px] border-0 ${typeConf.className}`}>{adj.type}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {adj.warehouseName} · {adj.items.length} item · {getAdjustmentTotalQty(adj)} unit
                  </p>
                  {adj.notes && <p className="text-xs text-muted-foreground italic">"{adj.notes}"</p>}
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    {adj.items.map((item) => (
                      <p key={item.id}>{item.alias}: {item.quantity} {item.reason && `— ${item.reason}`}</p>
                    ))}
                  </div>
                </div>
              );
            })}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
