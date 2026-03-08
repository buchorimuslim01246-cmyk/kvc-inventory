import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Products from "./pages/Products";
import Suppliers from "./pages/Suppliers";
import Customers from "./pages/Customers";
import CustomerDetail from "./pages/CustomerDetail";
import Warehouses from "./pages/Warehouses";
import Inbound from "./pages/Inbound";
import InboundDetail from "./pages/InboundDetail";
import DeliveryOrders from "./pages/DeliveryOrders";
import DODetail from "./pages/DODetail";
import Returns from "./pages/Returns";
import ReturnDetail from "./pages/ReturnDetail";
import Transfers from "./pages/Transfers";
import Opname from "./pages/Opname";
import OpnameDetail from "./pages/OpnameDetail";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/produk" element={<Products />} />
          <Route path="/supplier" element={<Suppliers />} />
          <Route path="/customer" element={<Customers />} />
          <Route path="/customer/:id" element={<CustomerDetail />} />
          <Route path="/gudang" element={<Warehouses />} />
          <Route path="/inbound" element={<Inbound />} />
          <Route path="/inbound/:id" element={<InboundDetail />} />
          <Route path="/delivery-order" element={<DeliveryOrders />} />
          <Route path="/delivery-order/:id" element={<DODetail />} />
          <Route path="/retur" element={<Returns />} />
          <Route path="/retur/:id" element={<ReturnDetail />} />
          <Route path="/transfer" element={<Transfers />} />
          <Route path="/opname" element={<Opname />} />
          <Route path="/opname/:id" element={<OpnameDetail />} />
          <Route path="/laporan" element={<Reports />} />
          <Route path="/pengaturan" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
