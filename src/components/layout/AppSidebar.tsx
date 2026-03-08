import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Package, Users, Building2, ClipboardList, Truck, BarChart3, Settings, Box,
  Warehouse, RotateCcw, ArrowRightLeft, FileBarChart,
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: Package, label: "Produk", path: "/produk" },
  { icon: Users, label: "Supplier", path: "/supplier" },
  { icon: Building2, label: "Customer", path: "/customer" },
  { icon: Warehouse, label: "Gudang", path: "/gudang" },
  { icon: ClipboardList, label: "Barang Masuk", path: "/inbound" },
  { icon: Truck, label: "Delivery Order", path: "/delivery-order" },
  { icon: RotateCcw, label: "Retur", path: "/retur" },
  { icon: ArrowRightLeft, label: "Transfer & Adj.", path: "/transfer" },
  { icon: BarChart3, label: "Stock Opname", path: "/opname" },
  { icon: FileBarChart, label: "Laporan", path: "/laporan" },
  { icon: Settings, label: "Pengaturan", path: "/pengaturan", disabled: true },
];

export default function AppSidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-sidebar flex flex-col">
      <div className="flex items-center gap-3 px-5 py-6 border-b border-sidebar-border">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sidebar-primary">
          <Box className="h-5 w-5 text-sidebar-primary-foreground" />
        </div>
        <div>
          <h1 className="text-base font-bold text-sidebar-foreground">SDX Supply</h1>
          <p className="text-xs text-sidebar-muted">Inventory & DO System</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = item.path === "/" ? location.pathname === "/" : location.pathname.startsWith(item.path);
          if (item.disabled) {
            return (
              <div key={item.path} className="sidebar-item text-sidebar-muted/50 cursor-not-allowed">
                <item.icon className="h-5 w-5" /><span>{item.label}</span>
                <span className="ml-auto text-[10px] uppercase tracking-wider opacity-60">Soon</span>
              </div>
            );
          }
          return (
            <Link key={item.path} to={item.path} className={`sidebar-item ${isActive ? "sidebar-item-active" : "sidebar-item-inactive"}`}>
              <item.icon className="h-5 w-5" /><span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-sidebar-border">
        <p className="text-xs text-sidebar-muted">v2.1 — F&B Supply</p>
      </div>
    </aside>
  );
}
