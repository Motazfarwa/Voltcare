import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, ShoppingBag, X } from "lucide-react";
import Logo from "../Logo";
import { SITE } from "../config";
import { useCart } from "../../context/CartContext";
import { PHONE, PHONE_HREF } from "../../lib/format";

const LINKS = [
  ["/boutique", "Batteries"],
  ["/services", "Pose et réparation"],
  ["/diagnostic", "Diagnostic gratuit"],
  ["/guides", "Conseils"],
  ["/contact", "Contact"],
];

export default function CelliaNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count, setOpen: openCart } = useCart();
  const { pathname } = useLocation();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div className={`mx-auto flex h-[68px] max-w-6xl items-center gap-4 rounded-[22px] bg-white/95 px-4 backdrop-blur transition-shadow sm:px-6 ${scrolled ? "shadow-lift" : "shadow-soft"} ring-1 ring-ink/[.05]`}>
        <Link to="/" aria-label={`Accueil ${SITE.name}`} className="shrink-0"><Logo /></Link>
        <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors ${isActive ? "bg-brand-50 text-brand-700" : "text-ink/65 hover:bg-brand-50/60 hover:text-ink"}`}>{label}</NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <a href={PHONE_HREF} title={PHONE} aria-label={`Appeler le ${PHONE}`} className="hidden h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100 md:grid"><Phone size={18} /></a>
          <button onClick={() => openCart(true)} className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-brand-50" aria-label={`Panier, ${count} article${count > 1 ? "s" : ""}`}>
            <ShoppingBag size={20} />
            {count > 0 && <span className="num absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-600 px-1 text-[10.5px] font-bold text-white">{count}</span>}
          </button>
          <Link to="/boutique" className="btn-primary hidden px-5 py-2.5 text-[14.5px] sm:inline-flex">Trouver ma batterie</Link>
          <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-brand-50 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mx-auto mt-2 max-w-6xl rounded-[22px] bg-white p-3 shadow-lift lg:hidden">
            {LINKS.map(([to, label]) => <NavLink key={to} to={to} className="block rounded-2xl px-4 py-3.5 text-[17px] font-medium hover:bg-brand-50">{label}</NavLink>)}
            <a href={PHONE_HREF} className="btn-primary mt-2 w-full py-3.5"><Phone size={17} />Appeler {PHONE}</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
