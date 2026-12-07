import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BatteryCharging, Car, Cpu, LayoutGrid, Package, PlugZap, Search, ShieldCheck, SlidersHorizontal, Truck, Wrench, X, Zap } from "lucide-react";
import { api } from "../lib/api";
import { CATEGORY, PHONE_HREF } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import ProductCard from "../components/ProductCard";
import { ErrorBox, PageHeader } from "../components/ui";

const EASE = [0.2, 0.7, 0.2, 1];
const ICONS = { "": LayoutGrid, hv_pack_reconditioned: BatteryCharging, hv_pack_new: Zap, hv_module: Cpu, battery_12v: Package, charger: PlugZap, accessory: Wrench };

function Skeleton() {
  return (
    <div className="rounded-panel bg-surface p-2 ring-1 ring-ink/[.06]">
      <div className="skeleton h-48 rounded-[18px]" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-3 w-1/3 rounded-full" /><div className="skeleton h-5 w-4/5 rounded-full" /><div className="skeleton h-3 w-full rounded-full" />
        <div className="flex justify-between pt-4"><div className="skeleton h-6 w-20 rounded-full" /><div className="skeleton h-10 w-24 rounded-full" /></div>
      </div>
    </div>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const { vehicle, openSelector } = useVehicle();
  const [data, setData] = useState(null);
  const [all, setAll] = useState([]);
  const [error, setError] = useState(null);
  const [q, setQ] = useState(() => params.get("q") || "");

  const category = params.get("category") || "";
  const modelId = params.get("model") || "";
  const sort = params.get("sort") || "popular";

  const update = (k, v) => {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    setParams(p, { replace: true });
  };

  useEffect(() => { api.products({}).then((d) => setAll(Array.isArray(d) ? d : d.items || [])).catch(() => {}); }, []);
  useEffect(() => {
    setData(null);
    const t = setTimeout(() => api.products({ category, model_id: modelId, q, sort }).then(setData).catch(setError), 200);
    return () => clearTimeout(t);
  }, [category, modelId, q, sort]);

  const counts = useMemo(() => {
    const c = { "": all.length };
    for (const p of all) c[p.category] = (c[p.category] || 0) + 1;
    return c;
  }, [all]);
  const cats = [["", "Tout"], ...Object.entries(CATEGORY)].filter(([k]) => !k || counts[k]);

  return (
    <>
      <PageHeader chip="Boutique" title="Batteries &" highlight="recharge"
        subtitle="Batteries hybrides reconditionnées ou neuves, modules, batteries 12 V et recharge. Livraison ou pose en atelier." />

      {/* promises band */}
      <div className="border-b border-ink/[.06] bg-surface">
        <motion.div initial="h" animate="s" variants={{ s: { transition: { staggerChildren: .08, delayChildren: .4 } } }}
          className="container-x grid grid-cols-2 gap-4 py-5 text-[14px] font-medium text-ink/75 md:grid-cols-4">
          {[[ShieldCheck, "Garantie jusqu'à 24 mois"], [Truck, "Livraison en 48 h"], [Wrench, "Pose en atelier"], [BatteryCharging, "Testée avant envoi"]].map(([I, t]) => (
            <motion.span key={t} variants={{ h: { opacity: 0, y: 10 }, s: { opacity: 1, y: 0 } }} className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600"><I size={18} /></span>{t}
            </motion.span>
          ))}
        </motion.div>
      </div>

      {/* sticky toolbar */}
      <div className="sticky z-30 border-b border-ink/[.06] bg-night/85 backdrop-blur-lg" style={{ top: "var(--header-h)" }}>
        <div className="container-x py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input className="input pl-11" placeholder="Rechercher une batterie, un modèle…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" />
              <AnimatePresence>{q && (
                <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} onClick={() => setQ("")} aria-label="Effacer"
                  className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-ink/[.06] text-ink/60 hover:bg-ink/10"><X size={14} /></motion.button>
              )}</AnimatePresence>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {modelId ? (
                <motion.span key="on" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white">
                  <Car size={16} /> Compatible {vehicle && String(vehicle.id) === modelId ? vehicle.label : "mon véhicule"}
                  <button onClick={() => update("model", "")} aria-label="Retirer le filtre" className="ml-1 grid h-5 w-5 place-items-center rounded-full bg-white/20 hover:bg-white/30"><X size={12} /></button>
                </motion.span>
              ) : (
                <motion.button key="off" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }}
                  onClick={vehicle ? () => update("model", vehicle.id) : openSelector} className="btn-ghost">
                  <Car size={16} /> {vehicle ? `Compatible ${vehicle.label}` : "Filtrer par voiture"}
                </motion.button>
              )}
            </AnimatePresence>
            <label className="relative lg:w-52">
              <SlidersHorizontal size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45" />
              <select className="input appearance-none pl-10" value={sort} onChange={(e) => update("sort", e.target.value)} aria-label="Trier">
                <option value="popular">Populaires</option><option value="price_asc">Prix croissant</option>
                <option value="price_desc">Prix décroissant</option><option value="newest">Nouveautés</option>
              </select>
            </label>
          </div>
          <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist">
            {cats.map(([k, v]) => {
              const I = ICONS[k] || Package;
              const on = category === k;
              return (
                <button key={k} role="tab" aria-selected={on} onClick={() => update("category", k)}
                  className={`relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${on ? "text-white" : "bg-surface text-ink/70 ring-1 ring-ink/[.08] hover:text-ink"}`}>
                  {on && <motion.span layoutId="shop-cat" className="absolute inset-0 rounded-full bg-brand-600 shadow-glow" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                  <I size={16} className="relative" /><span className="relative">{v}</span>
                  {counts[k] != null && <span className={`num relative rounded-full px-1.5 text-[12px] ${on ? "bg-white/20" : "bg-ink/[.06]"}`}>{counts[k]}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section className="container-x py-10">
        <ErrorBox error={error} />
        <div className="mb-6 flex items-center justify-between text-[15px] text-ink/60">
          <AnimatePresence mode="wait">
            <motion.span key={data ? data.length : "l"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
              {data ? <><b className="num text-ink">{data.length}</b> batterie{data.length > 1 ? "s" : ""} trouvée{data.length > 1 ? "s" : ""}</> : "Recherche…"}
            </motion.span>
          </AnimatePresence>
        </div>
        {!data ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} />)}</div>
        ) : data.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} className="card mx-auto max-w-xl p-10 text-center">
            <Search size={36} className="mx-auto text-brand-600" />
            <h2 className="mt-4 text-[22px] font-bold">Aucune batterie ne correspond</h2>
            <p className="mt-2 text-ink/60">Changez de catégorie ou appelez-nous : nous trouvons la batterie de presque toutes les voitures.</p>
            <div className="mt-6 flex justify-center gap-3"><button onClick={() => { setQ(""); setParams({}, { replace: true }); }} className="btn-ghost">Tout afficher</button><a href={PHONE_HREF} className="btn-primary">Nous appeler</a></div>
          </motion.div>
        ) : (
          <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {data.map((p, i) => (
                <motion.div key={p.id} layout initial={{ opacity: 0, y: 30, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .95 }}
                  transition={{ duration: .5, ease: EASE, delay: Math.min(i, 8) * .06 }}>
                  <ProductCard p={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .7, ease: EASE }}
          className="mt-16 flex flex-col items-center justify-between gap-5 rounded-panel bg-brand-600 p-8 text-white sm:flex-row sm:p-10">
          <div>
            <h2 className="text-[24px] font-bold">Vous ne trouvez pas votre batterie ?</h2>
            <p className="mt-1 text-white/75">Faites le diagnostic gratuit ou appelez-nous, on vous répond en quelques minutes.</p>
          </div>
          <div className="flex shrink-0 gap-3">
            <Link to="/diagnostic" className="btn bg-white text-brand-700 hover:bg-brand-50">Diagnostic gratuit</Link>
            <a href={PHONE_HREF} className="btn bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20">Appeler</a>
          </div>
        </motion.div>
      </section>
    </>
  );
}
