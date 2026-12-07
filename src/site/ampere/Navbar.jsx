import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Car, Menu, Phone, Search, ShieldCheck, ShoppingCart, Truck, Wrench, X } from "lucide-react";
import Logo from "../Logo";
import { SITE } from "../config";
import { useCart } from "../../context/CartContext";
import { useVehicle } from "../../context/VehicleContext";
import { PHONE, PHONE_HREF } from "../../lib/format";

const CATS = [
  ["/boutique?category=hv_pack_reconditioned", "Batteries hybrides"],
  ["/boutique?category=battery_12v", "Batteries 12 V"],
  ["/boutique?category=hv_module", "Modules"],
  ["/boutique?category=charger", "Recharge"],
  ["/services", "Pose et réparation"],
  ["/diagnostic", "Diagnostic gratuit"],
  ["/contact", "Aide et contact"],
];

function SearchBox({ className = "" }) {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  return (
    <form role="search" className={`relative ${className}`} onSubmit={(e) => { e.preventDefault(); nav(`/boutique${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`); }}>
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher une batterie"
        placeholder="Rechercher une batterie, un modèle (Yaris, Prius…)"
        className="h-12 w-full rounded-xl bg-fog pl-11 pr-28 text-[15px] outline-none ring-1 ring-transparent transition placeholder:text-ink/40 focus:bg-white focus:ring-2 focus:ring-brand-600/40" />
      <button className="absolute right-1.5 top-1.5 h-9 rounded-lg bg-brand-600 px-4 text-[14px] font-semibold text-white hover:bg-brand-500">Rechercher</button>
    </form>
  );
}

export default function AmpereNavbar() {
  const [open, setOpen] = useState(false);
  const { count, setOpen: openCart } = useCart();
  const { vehicle, openSelector } = useVehicle();
  const { pathname, search } = useLocation();
  useEffect(() => setOpen(false), [pathname, search]);
  const current = pathname + search;

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white shadow-[0_1px_0_rgba(14,22,40,.08)]">
      <div className="bg-brand-600 text-[13px] text-white/85">
        <div className="container-x flex h-10 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-6">
            <span className="flex items-center gap-1.5 truncate"><Truck size={15} className="text-[#FFC400]" />Livraison en 48 h partout en France</span>
            <span className="hidden items-center gap-1.5 md:flex"><Wrench size={15} className="text-[#FFC400]" />Pose en atelier sur rendez-vous</span>
            <span className="hidden items-center gap-1.5 lg:flex"><ShieldCheck size={15} className="text-[#FFC400]" />Garantie jusqu'à 24 mois</span>
          </div>
          <a href={PHONE_HREF} className="num flex shrink-0 items-center gap-1.5 font-semibold text-white hover:text-[#FFC400]"><Phone size={14} />{PHONE}</a>
        </div>
      </div>

      <div className="container-x flex h-[72px] items-center gap-5">
        <Link to="/" aria-label={`Accueil ${SITE.name}`} className="shrink-0"><Logo /></Link>
        <SearchBox className="mx-auto hidden max-w-xl flex-1 lg:block" />
        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <button onClick={openSelector} className="hidden items-center gap-2 rounded-xl px-3 py-2.5 text-[14px] font-semibold text-ink/75 hover:bg-fog md:flex">
            <Car size={19} className="text-brand-600" /><span className="max-w-[140px] truncate">{vehicle ? vehicle.label : "Ma voiture"}</span>
          </button>
          <button onClick={() => openCart(true)} className="relative flex items-center gap-2 rounded-xl px-3 py-2.5 text-[14px] font-semibold text-ink/75 hover:bg-fog" aria-label={`Panier, ${count} article${count > 1 ? "s" : ""}`}>
            <ShoppingCart size={20} className="text-brand-600" /><span className="hidden sm:inline">Panier</span>
            {count > 0 && <span className="num absolute left-6 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#FFC400] px-1 text-[11px] font-bold text-ink">{count}</span>}
          </button>
          <button className="rounded-xl p-2.5 hover:bg-fog lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>

      <nav className="hidden border-t border-ink/[.07] lg:block" aria-label="Catégories">
        <div className="container-x flex h-[46px] items-stretch gap-1">
          {CATS.map(([to, label]) => {
            const active = current === to || (to === "/services" && pathname === "/services");
            return (
              <NavLink key={to} to={to} className={`relative flex items-center whitespace-nowrap px-3 text-[14.5px] font-semibold transition-colors ${active ? "text-brand-600" : "text-ink/65 hover:text-brand-600"}`}>
                {label}
                {active && <motion.span layoutId="amp-cat" className="absolute inset-x-3 bottom-0 h-[3px] rounded-full bg-[#FFC400]" />}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-ink/10 bg-white lg:hidden">
            <div className="container-x space-y-1 py-4">
              <SearchBox className="mb-3" />
              {CATS.map(([to, label]) => <Link key={to} to={to} className="block rounded-xl px-3 py-3 text-[17px] font-semibold hover:bg-fog">{label}</Link>)}
              <button onClick={openSelector} className="btn-primary mt-3 w-full py-3.5"><Car size={18} />{vehicle ? vehicle.label : "Choisir ma voiture"}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
