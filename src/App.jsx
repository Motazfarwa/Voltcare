import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Symptoms from "./pages/Symptoms";
import FaultCodes from "./pages/FaultCodes";
import Models from "./pages/Models";
import ModelDetail from "./pages/ModelDetail";
import Diagnostic from "./pages/Diagnostic";
import DiagnosticResult from "./pages/DiagnosticResult";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import Guides from "./pages/Guides";
import GuideDetail from "./pages/GuideDetail";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Login from "./pages/admin/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Calls from "./pages/admin/Calls";
import CallDetail from "./pages/admin/CallDetail";
import Leads from "./pages/admin/Leads";
import Orders from "./pages/admin/Orders";
import Products from "./pages/admin/Products";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="symptomes" element={<Symptoms />} />
        <Route path="codes-defaut" element={<FaultCodes />} />
        <Route path="modeles" element={<Models />} />
        <Route path="modeles/:slug" element={<ModelDetail />} />
        <Route path="diagnostic" element={<Diagnostic />} />
        <Route path="diagnostic/:reference" element={<DiagnosticResult />} />
        <Route path="boutique" element={<Shop />} />
        <Route path="boutique/:slug" element={<ProductDetail />} />
        <Route path="commande" element={<Checkout />} />
        <Route path="suivi-commande" element={<OrderTracking />} />
        <Route path="guides" element={<Guides />} />
        <Route path="guides/:slug" element={<GuideDetail />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="admin/login" element={<Login />} />
      <Route path="admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="appels" element={<Calls />} />
        <Route path="appels/:id" element={<CallDetail />} />
        <Route path="prospects" element={<Leads />} />
        <Route path="commandes" element={<Orders />} />
        <Route path="produits" element={<Products />} />
      </Route>
    </Routes>
  );
}
