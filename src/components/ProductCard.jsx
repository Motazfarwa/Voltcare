import { Link } from "react-router-dom";
import { ShieldCheck, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { CATEGORY, eur } from "../lib/format";

const ICON = { hv_pack_reconditioned: "♻️", hv_pack_new: "🔋", hv_module: "🧩", battery_12v: "🔌", charger: "⚡", accessory: "🧰" };

export default function ProductCard({ p }) {
  const { add } = useCart();
  const discount = p.compare_at_price ? Math.round((1 - p.price / p.compare_at_price) * 100) : 0;
  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-soft">
      <Link to={`/boutique/${p.slug}`} className="relative grid h-40 place-items-center bg-gradient-to-br from-slate-50 to-brand-50 text-6xl">
        <span className="transition group-hover:scale-110">{ICON[p.category] || "🔋"}</span>
        {discount > 0 && <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-2 py-0.5 text-xs font-bold text-white">-{discount}%</span>}
        {p.stock <= 3 && p.stock > 0 && <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">Plus que {p.stock}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">{CATEGORY[p.category]}</span>
        <Link to={`/boutique/${p.slug}`} className="mt-1 line-clamp-2 font-semibold hover:text-brand-700">{p.name}</Link>
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">{p.short_description}</p>
        <div className="mt-2 flex items-center gap-1 text-xs text-slate-500"><ShieldCheck size={14} className="text-brand-500" /> Garantie {p.warranty_months} mois · {p.voltage}</div>
        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <div className="text-xl font-extrabold">{eur(p.price)}</div>
            {p.compare_at_price && <div className="text-xs text-slate-400 line-through">{eur(p.compare_at_price)}</div>}
          </div>
          <button disabled={p.stock < 1} onClick={() => add(p)} className="btn-primary px-3 py-2"><ShoppingBag size={16} /> {p.stock < 1 ? "Épuisé" : "Ajouter"}</button>
        </div>
      </div>
    </div>
  );
}
