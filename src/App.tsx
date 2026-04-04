import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { CartProvider } from "@/contexts/CartContext";

import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import CollectionPage from "./pages/CollectionPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import AboutPage from "./pages/AboutPage";
import BuildPlanPage from "./pages/BuildPlanPage";
import SubscriptionsPage from "./pages/account/SubscriptionsPage";

import Login from "./pages/backoffice/Login";
import Dashboard from "./pages/backoffice/Dashboard";
import Subscriptions from "./pages/backoffice/Subscriptions";
import Orders from "./pages/backoffice/Orders";
import Customers from "./pages/backoffice/Customers";
import CustomerDetail from "./pages/backoffice/CustomerDetail";
import Products from "./pages/backoffice/Products";
import Automations from "./pages/backoffice/Automations";
import Settings from "./pages/backoffice/Settings";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider defaultTheme="light">
    <CartProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Storefront */}
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/collections/:handle" element={<CollectionPage />} />
              <Route path="/products/:handle" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-confirmation/:id" element={<OrderConfirmationPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/build-plan" element={<BuildPlanPage />} />

              {/* Customer account */}
              <Route path="/account/subscriptions" element={<SubscriptionsPage />} />

              {/* Back office */}
              <Route path="/backoffice/login" element={<Login />} />
              <Route path="/backoffice" element={<Dashboard />} />
              <Route path="/backoffice/subscriptions" element={<Subscriptions />} />
              <Route path="/backoffice/orders" element={<Orders />} />
              <Route path="/backoffice/customers" element={<Customers />} />
              <Route path="/backoffice/customers/:id" element={<CustomerDetail />} />
              <Route path="/backoffice/products" element={<Products />} />
              <Route path="/backoffice/automations" element={<Automations />} />
              <Route path="/backoffice/settings" element={<Settings />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </CartProvider>
  </ThemeProvider>
);

export default App;
