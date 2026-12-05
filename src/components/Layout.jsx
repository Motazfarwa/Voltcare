import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import VehicleSelectorModal from "./VehicleSelectorModal";
import CartDrawer from "./CartDrawer";
import AIAssistant from "./AIAssistant";

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <VehicleSelectorModal />
      <CartDrawer />
      <AIAssistant />
    </div>
  );
}
