import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Minus, Plus, Recycle, ShieldCheck, ShoppingBag, Truck, Wrench } from "lucide-react";
import { api } from "../lib/api";
import { useFetch } from "../lib/useFetch";
import { CATEGORY, eur, years } from "../lib/format";
import { useCart } from "../context/CartContext";
import { useVehicle } from "../context/VehicleContext";
import { ErrorBox, Spinner } from "../components/ui";

export default function ProductDetail() {
  const { slug } = useParams();
  const { data: p, loading, error } = useFetch(() => api.product(slug), [slug]);
  const { add } = useCart();
  const { vehicle } = useVehicle();
  const [qty, setQty] = useState(1);

  if (loading) return <Spinner />;
  if (error) return <div className="container-x py-12"><ErrorBox error={error} /></div>;

  const fits = vehicle && p.compatible_models.some((m) => m.id === vehicle.id);
  return (
    <section className="container-x py-12">
      <Link to="/boutique" className="text-sm text-slate-500 hover:text-brand-700">← Boutique</Link>
      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        <div className="card grid h-96 place-items-center bg-gradient-to-br from-slate-50 to-brand-50 text-9xl">🔋</div>
        <div>
          <span className="text-sm font-semibold uppercase text-brand-600">{CATEGORY[p.category]} · réf. {p.sku}</span>
          <h1 className="mt-2 text-3xl font-extrabold">{p.name}</h1>
          <p className="mt-3 text-slate-600">{p.short_description}</p>

          {vehicle && p.compatible_models.length > 0 && (
            <div className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${fits ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
              {fits ? `✓ Compatible avec votre ${vehicle.label}` : `⚠ Non listé comme compatible avec votre ${vehicle.label} – contactez-nous pour vérifier`}
            </div>
          )}

          <div className="mt-6 flex items-end gap-3">
            <span className="text-4xl font-extrabold">{eur(p.price)}</span>
            {p.compare_at_price && <span className="pb-1 text-lg text-slate-400 line-through">{eur(p.compare_at_price)}</span>}
          </div>
          <p className="mt-1 text-sm text-slate-500">{p.stock > 0 ? `En stock (${p.stock})` : "Rupture – disponible sur commande"}</p>

          <div className="mt-6 flex gap-3">
            <div className="flex items-center rounded-xl border border-slate-200 bg-white">
              <button className="p-3" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Moins"><Minus size={16} /></button>
              <span className="w-8 text-center font-semibold">{qty}</span>
              <button className="p-3" onClick={() => setQty(Math.min(p.stock, qty + 1))} aria-label="Plus"><Plus size={16} /></button>
            </div>
            <button disabled={p.stock < 1} onClick={() => add(p, qty)} className="btn-primary flex-1"><ShoppingBag size={18} /> Ajouter au panier</button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {[[ShieldCheck, `Garantie ${p.warranty_months} mois`], [Wrench, "Pose en atelier ou à domicile"], [Recycle, "Reprise de l'ancienne batterie"], [Truck, "Livraison suivie"]].map(([I, t]) => (
              <div key={t} className="flex items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200"><I size={16} className="text-brand-600" />{t}</div>
            ))}
          </div>

          <table className="mt-6 w-full text-sm">
            <tbody>
              {[["Capacité", p.capacity], ["Tension", p.voltage], ["Garantie", `${p.warranty_months} mois`]].map(([k, v]) => (
                <tr key={k} className="border-b border-slate-100"><td className="py-2 text-slate-500">{k}</td><td className="py-2 font-semibold">{v || "—"}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 whitespace-pre-line text-slate-700">{p.description}</p>
        </div>
      </div>

      {p.compatible_models.length > 0 && (
        <div className="mt-14">
          <h2 className="text-xl font-bold">Véhicules compatibles</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.compatible_models.map((m) => (
              <Link key={m.id} to={`/modeles/${m.slug}`} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm hover:border-brand-500">
                <Check size={14} className="text-brand-500" /> {m.name} <span className="text-slate-400">({years(m)})</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
