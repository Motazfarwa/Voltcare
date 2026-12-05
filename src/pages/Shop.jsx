import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Car, Search, X } from "lucide-react";
import { api } from "../lib/api";
import { CATEGORY } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import ProductCard from "../components/ProductCard";
import { ErrorBox, PageHeader, Spinner } from "../components/ui";

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const { vehicle, openSelector } = useVehicle();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");

  const category = params.get("category") || "";
  const modelId = params.get("model") || "";
  const sort = params.get("sort") || "popular";

  const update = (k, v) => {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    setParams(p, { replace: true });
  };

  useEffect(() => {
    setData(null);
    const t = setTimeout(() => api.products({ category, model_id: modelId, q, sort }).then(setData).catch(setError), 200);
    return () => clearTimeout(t);
  }, [category, modelId, q, sort]);

  return (
    <>
      <PageHeader chip="Boutique" title="Batteries &" highlight="recharge"
        subtitle="Batteries haute tension reconditionnées ou neuves, modules, batteries 12 V et bornes. Pose en atelier ou à domicile." />
      <section className="container-x py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-10" placeholder="Rechercher un produit…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {modelId ? (
            <span className="inline-flex items-center gap-2 rounded-xl border border-brand-500 bg-brand-50 px-3 py-2.5 text-sm font-semibold text-brand-700">
              <Car size={16} /> Compatible {vehicle && String(vehicle.id) === modelId ? vehicle.label : "mon véhicule"}
              <button onClick={() => update("model", "")} aria-label="Retirer le filtre"><X size={14} /></button>
            </span>
          ) : vehicle ? (
            <button onClick={() => update("model", vehicle.id)} className="btn-ghost"><Car size={16} /> Compatible {vehicle.label}</button>
          ) : (
            <button onClick={openSelector} className="btn-ghost"><Car size={16} /> Filtrer par véhicule</button>
          )}
          <select className="input lg:w-48" value={sort} onChange={(e) => update("sort", e.target.value)}>
            <option value="popular">Populaires</option><option value="price_asc">Prix croissant</option>
            <option value="price_desc">Prix décroissant</option><option value="newest">Nouveautés</option>
          </select>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {[["", "Tout"], ...Object.entries(CATEGORY)].map(([k, v]) => (
            <button key={k} onClick={() => update("category", k)} className={`rounded-full border px-4 py-1.5 text-sm font-medium ${category === k ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 bg-white"}`}>{v}</button>
          ))}
        </div>

        <div className="mt-8"><ErrorBox error={error} /></div>
        {!data ? <Spinner /> : data.length === 0 ? (
          <div className="card p-10 text-center text-slate-600">Aucun produit ne correspond. Contactez-nous : nous trouvons la batterie de presque tous les modèles.</div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        )}
      </section>
    </>
  );
}
