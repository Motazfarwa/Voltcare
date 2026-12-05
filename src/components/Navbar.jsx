import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowRight, Car, Menu, Phone, ShoppingBag, X } from "lucide-react";
import { Logo } from "./ui";
import { useCart } from "../context/CartContext";
import { useVehicle } from "../context/VehicleContext";
import { PHONE_HREF } from "../lib/format";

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
  const { count, setOpen: openCart } = useCart();
  const { vehicle, openSelector } = useVehicle();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-4">
        <Link to="/" onClick={() => setOpen(false)}><Logo /></Link>

        <nav className="ml-4 hidden items-center gap-0.5 lg:flex">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition ${isActive ? "text-brand-700" : "text-slate-600 hover:text-ink"}`}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button onClick={openSelector} title="Mon véhicule"
            className="hidden items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium hover:border-brand-500 md:flex xl:flex">
            <Car size={16} className="text-brand-600" />
            <span className="max-w-[120px] truncate">{vehicle ? vehicle.label : "Mon véhicule"}</span>
          </button>
          <a href={PHONE_HREF} className="btn-ghost hidden px-3 py-2 2xl:inline-flex"><Phone size={16} /> Appeler</a>
          <button onClick={() => openCart(true)} className="relative rounded-xl border border-slate-200 bg-white p-2.5 hover:border-brand-500" aria-label="Panier">
            <ShoppingBag size={18} />
            {count > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">{count}</span>}
          </button>
          <Link to="/diagnostic" className="btn-primary hidden px-4 py-2.5 sm:inline-flex">Diagnostic gratuit <ArrowRight size={16} /></Link>
          <button className="rounded-xl p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-slate-200 bg-white lg:hidden">
          <div className="container-x grid gap-1 py-3">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-slate-50">{label}</NavLink>
            ))}
            <button onClick={() => { setOpen(false); openSelector(); }} className="rounded-lg px-3 py-2.5 text-left font-medium hover:bg-slate-50">
              🚗 {vehicle ? vehicle.label : "Choisir mon véhicule"}
            </button>
            <Link to="/diagnostic" onClick={() => setOpen(false)} className="btn-primary mt-2">Diagnostic gratuit</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
