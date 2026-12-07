import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Car, Menu, Phone, ShoppingBag, X } from "lucide-react";
import { Logo } from "./ui";
import { useCart } from "../context/CartContext";
import { useVehicle } from "../context/VehicleContext";
import { PHONE, PHONE_HREF } from "../lib/format";

const LINKS = [
  ["/services", "Services"],
  ["/boutique", "Boutique"],
  ["/symptomes", "Symptômes"],
  ["/codes-defaut", "Codes défaut"],
  ["/modeles", "Modèles"],
  ["/guides", "Guides"],
  ["/contact", "Contact"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count, setOpen: openCart } = useCart();
  const { vehicle, openSelector } = useVehicle();
  const { pathname } = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  const onDark = pathname === "/" && !scrolled && !open; // over the home page photo

  return (
    <header className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-colors duration-500 ${onDark ? "text-white" : "text-ink"}`}>
      <div className={`mx-auto flex h-14 max-w-6xl items-center gap-3 rounded-full px-3 pl-5 transition-all duration-500 ${scrolled ? "glass shadow-lift" : "bg-transparent"}`}>
        <Link to="/" aria-label="Accueil"><Logo /></Link>

        <nav className="relative mx-auto hidden items-center lg:flex" aria-label="Navigation principale">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `relative whitespace-nowrap px-3.5 py-2 text-[14px] font-medium transition-colors ${onDark ? (isActive ? "text-white" : "text-white/70 hover:text-white") : isActive ? "text-ink" : "text-ink/55 hover:text-ink"}`}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-pill" className={`absolute inset-0 rounded-full ${onDark ? "bg-white/15 ring-1 ring-white/20" : "bg-ink/[.08] ring-1 ring-ink/10"}`} transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <button onClick={openSelector} className="hidden items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium opacity-75 hover:opacity-100 md:flex">
            <Car size={16} /><span className="max-w-[130px] truncate">{vehicle ? vehicle.label : "Mon véhicule"}</span>
          </button>
          <button onClick={() => openCart(true)} className="relative rounded-full p-2.5 opacity-75 hover:opacity-100" aria-label={`Panier, ${count} article${count > 1 ? "s" : ""}`}>
            <ShoppingBag size={18} />
            <AnimatePresence>
              {count > 0 && (
                <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  className="num absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-charge px-1 text-[10px] font-bold text-white">{count}</motion.span>
              )}
            </AnimatePresence>
          </button>
          <a href={PHONE_HREF} className="hidden items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-[14px] font-semibold opacity-80 hover:opacity-100 2xl:flex" aria-label={`Appeler le ${PHONE}`}>
            <Phone size={15} /><span className="num">{PHONE}</span>
          </a>
          <Link to="/diagnostic" className="btn-primary hidden px-4 py-2 text-[14px] sm:inline-flex">Diagnostic gratuit</Link>
          <button className="rounded-full p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="glass mx-auto mt-2 max-w-6xl rounded-3xl p-5 text-ink lg:hidden">
            {LINKS.map(([to, label], i) => (
              <motion.div key={to} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                <NavLink to={to} className="block py-2.5 font-display text-[22px] font-semibold">{label}</NavLink>
              </motion.div>
            ))}
            <button onClick={() => { setOpen(false); openSelector(); }} className="py-3 text-left text-[16px] text-ink/60">
              {vehicle ? `Mon véhicule : ${vehicle.label}` : "Choisir mon véhicule"}
            </button>
            <Link to="/diagnostic" className="btn-primary mt-3 w-full py-3.5">Diagnostic gratuit</Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
