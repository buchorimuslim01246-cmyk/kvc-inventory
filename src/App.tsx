import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Suppliers from "./pages/Suppliers";
import SupplierDetail from "./pages/SupplierDetail";
import Inbound from "./pages/Inbound";
import InboundDetail from "./pages/InboundDetail";
import Opname from "./pages/Opname";
import OpnameDetail from "./pages/OpnameDetail";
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
          <Route path="/produk/:id" element={<ProductDetail />} />
          <Route path="/supplier" element={<Suppliers />} />
          <Route path="/supplier/:id" element={<SupplierDetail />} />
          <Route path="/inbound" element={<Inbound />} />
          <Route path="/inbound/:id" element={<InboundDetail />} />
          <Route path="/opname" element={<Opname />} />
          <Route path="/opname/:id" element={<OpnameDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
