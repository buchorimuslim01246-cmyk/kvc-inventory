import AppLayout from "@/components/layout/AppLayout";
import StatsCard from "@/components/dashboard/StatsCard";
import LowStockTable from "@/components/dashboard/LowStockTable";
import {
  getTotalStock,
  getTotalProducts,
  getTotalVariants,
  getLowStockVariants,
  getOutOfStockVariants,
  getStockValue,
  formatRupiah,
} from "@/lib/mock-data";
import { Package, Layers, AlertTriangle, Wallet } from "lucide-react";

const Dashboard = () => {
  const lowCount = getLowStockVariants().length + getOutOfStockVariants().length;

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="page-header">Dashboard</h1>
          <p className="page-subheader mt-1">Ringkasan inventaris gudang Anda</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            icon={Package}
            label="Total Produk"
            value={getTotalProducts()}
            subtitle={`${getTotalVariants()} varian`}
          />
          <StatsCard
            icon={Layers}
            label="Total Stok"
            value={getTotalStock().toLocaleString("id-ID")}
            subtitle="unit"
          />
          <StatsCard
            icon={AlertTriangle}
            label="Perlu Restock"
            value={lowCount}
            subtitle="varian"
            variant={lowCount > 0 ? "warning" : "default"}
          />
          <StatsCard
            icon={Wallet}
            label="Nilai Stok"
            value={formatRupiah(getStockValue())}
          />
        </div>

        {/* Low Stock Alert */}
        <div className="bg-card rounded-xl border border-border/60 shadow-sm">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Peringatan Stok</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Varian dengan stok ≤ 5 unit</p>
          </div>
          <LowStockTable />
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
