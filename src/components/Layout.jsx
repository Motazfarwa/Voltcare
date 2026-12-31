import { useEffect } from "react";
import { Link, useLocation, useOutlet } from "react-router-dom";
import { Phone, Stethoscope } from "lucide-react";
import { PHONE_HREF } from "../lib/format";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import Lenis from "lenis";
import { SiteNavbar as Navbar, SiteFooter as Footer } from "../site";
import VehicleSelectorModal from "./VehicleSelectorModal";
import CartDrawer from "./CartDrawer";
import AIAssistant from "./AIAssistant";
import CookieBanner from "./CookieBanner";
import { SITE } from "../site/config";

function useSmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        if (reduce || navigator.webdriver || window.matchMedia?.("(pointer: coarse)").matches) return; // keep native scroll for accessibility and automated tests
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let id;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    window.__lenis = lenis;
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-brand-600 to-charge" />;
}

function CursorGlow() {
  useEffect(() => {
    const el = document.getElementById("cursor-glow");
    const move = (e) => { el.style.transform = `translate(${e.clientX - 300}px, ${e.clientY - 300}px)`; };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return <div id="cursor-glow" className="pointer-events-none fixed left-0 top-0 z-0 hidden h-[600px] w-[600px] rounded-full opacity-60 transition-transform duration-300 ease-out md:block"
    style={{ background: "radial-gradient(circle, rgb(var(--brand-600) / .06), transparent 60%)" }} />;
}

/** Phones: the two main actions always under the thumb. */
function MobileBar() {
  return (
    <motion.div initial={{ y: 90 }} animate={{ y: 0 }} transition={{ delay: 1, type: "spring", stiffness: 220, damping: 26 }}
      className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-2 gap-2 rounded-2xl bg-white/90 p-2 shadow-lift ring-1 ring-ink/10 backdrop-blur-xl lg:hidden">
      <a href={PHONE_HREF} className="flex items-center justify-center gap-2 rounded-xl bg-fog py-3 text-[15px] font-semibold text-ink"><Phone size={17} />Appeler</a>
      <Link to="/diagnostic" className="flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-[15px] font-semibold text-white"><Stethoscope size={17} />Demander un devis</Link>
    </motion.div>
  );
}

// Un titre d'onglet par page (utile pour Google et pour la qualité des annonces).
const PAGE_TITLES = {
  services: "Réparation et équilibrage de batterie hybride",
  symptomes: "Symptômes d'une batterie hybride usée",
  "codes-defaut": "Codes défaut batterie hybride (P0A80…)",
  modeles: "Modèles compatibles : batteries hybrides et électriques",
  diagnostic: "Diagnostic batterie hybride en ligne",
  boutique: "Batteries hybrides, électriques et 12 V",
  commande: "Votre commande",
  "suivi-commande": "Suivi de commande",
  guides: "Guides batteries hybrides et électriques",
  contact: "Contact",
};

// Titre précis écrit dans le HTML au build (scripts/snapshot.mjs) : gardé pour la page d'arrivée.
const norm = (p) => p.replace(/\/+$/, "") || "/";
const FIRST = typeof window !== "undefined" ? { path: norm(window.location.pathname), title: document.title } : null;

function usePageTitle(pathname) {
  useEffect(() => {
    if (FIRST && norm(pathname) === FIRST.path && document.querySelector('link[rel="canonical"]')) {
      document.title = FIRST.title;
      return;
    }
    const section = pathname.split("/")[1] || "";
    const label = PAGE_TITLES[section];
    document.title = label ? `${label} | ${SITE.name}` : SITE.title;
  }, [pathname]);
}

export default function Layout() {
  const location = useLocation();
  const outlet = useOutlet();
  useSmoothScroll();
  useEffect(() => {
    window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo({ top: 0 });
  }, [location.pathname]);
  usePageTitle(location.pathname);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip pb-20 lg:pb-0">
      <ScrollProgress />
      <CursorGlow />
      <Navbar />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={location.pathname} className="relative z-10 flex-1"
          style={{ paddingTop: location.pathname === "/" ? 0 : "var(--header-h)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}>
          {outlet}
        </motion.main>
      </AnimatePresence>
      <Footer />
      <VehicleSelectorModal />
      <CartDrawer />
      <AIAssistant />
      <CookieBanner />
      {!location.pathname.startsWith("/commande") && <MobileBar />}
    </div>
  );
}
