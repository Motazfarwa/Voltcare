import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { Suspense } from "react";
import { SiteHome } from "./site";
import { SITE, BACKOFFICE_URL } from "./site/config";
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
import Thanks from "./pages/Thanks";
import NotFound from "./pages/NotFound";
import Login from "./pages/admin/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Calls from "./pages/admin/Calls";
import CallDetail from "./pages/admin/CallDetail";
import Leads from "./pages/admin/Leads";
import LeadDetail from "./pages/admin/LeadDetail";
import Analytics from "./pages/admin/Analytics";
import Documents from "./pages/admin/Documents";
import DocumentEditor from "./pages/admin/DocumentEditor";
import DocumentView from "./pages/admin/DocumentView";
import Calendar from "./pages/admin/Calendar";
import Mail from "./pages/admin/Mail";
import Chat from "./pages/admin/Chat";
import Finances from "./pages/admin/Finances";
import Vehicles from "./pages/admin/Vehicles";
import Settings from "./pages/admin/Settings";
import Telephone from "./pages/admin/Telephone";
import Orders from "./pages/admin/Orders";
import Products from "./pages/admin/Products";

/** The back-office is shared by the 3 websites and served by the VoltCare app. */
function ToBackoffice() {
  if (typeof window !== "undefined") window.location.replace(BACKOFFICE_URL);
  return null;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Suspense fallback={<div className="min-h-screen" />}><SiteHome /></Suspense>} />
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
        <Route path="merci" element={<Thanks />} />
        <Route path="diagnostic/merci" element={<Thanks />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {SITE.hasAdmin ? (
        <>
        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="appels" element={<Calls />} />
          <Route path="appels/:id" element={<CallDetail />} />
          <Route path="analytique" element={<Analytics />} />
          <Route path="leads" element={<Leads />} />
          <Route path="leads/:id" element={<LeadDetail />} />
          <Route path="prospects" element={<Leads />} />
          <Route path="documents" element={<Documents />} />
          <Route path="documents/nouveau" element={<DocumentEditor />} />
          <Route path="documents/:id" element={<DocumentView />} />
          <Route path="documents/:id/modifier" element={<DocumentEditor />} />
          <Route path="calendrier" element={<Calendar />} />
          <Route path="mail" element={<Mail />} />
          <Route path="chat" element={<Chat />} />
          <Route path="finances" element={<Finances />} />
          <Route path="vehicules" element={<Vehicles />} />
          <Route path="parametres" element={<Settings />} />
          <Route path="telephone" element={<Telephone />} />
          <Route path="commandes" element={<Orders />} />
          <Route path="produits" element={<Products />} />
        </Route>
        </>
      ) : (
        <Route path="admin/*" element={<ToBackoffice />} />
      )}
    </Routes>
  );
}
