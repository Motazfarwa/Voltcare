import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Check, LayoutGrid, Search, ShoppingBag, Stethoscope, X } from "lucide-react";
import { api } from "../lib/api";
import { POWERTRAIN, years } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import { CarIllustration, Spinner } from "./ui";

const STEPS = ["Marque", "Modèle", "Diagnostic"];

export default function VehicleSelectorModal() {
  const { selectorOpen, closeSelector, setVehicle } = useVehicle();
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0 intro, 1 brands, 2 models, 3 done
  const [brands, setBrands] = useState(null);
  const [brand, setBrand] = useState(null);
  const [models, setModels] = useState(null);
  const [chosen, setChosen] = useState(null);
  const [q, setQ] = useState("");
  const [pt, setPt] = useState("");
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!selectorOpen) return;
    setStep(0); setBrand(null); setChosen(null); setQ(""); setPt("");
    api.stats().then(setStats).catch(() => {});
    if (!brands) api.brands().then(setBrands).catch(() => setBrands([]));
  }, [selectorOpen]); // eslint-disable-line

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && closeSelector();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeSelector]);

  const pickBrand = (b) => {
    setBrand(b); setModels(null); setStep(2); setPt("");
    api.brandModels(b.slug).then(setModels);
  };

  const pickModel = (m) => {
    const v = { id: m.id, slug: m.slug, label: `${brand.name} ${m.name}`, brand: brand.name, model: m.name,
      powertrain: m.powertrain, year_start: m.year_start, battery_kwh: m.battery_kwh };
    setVehicle(v); setChosen(v); setStep(3);
  };

  const go = (to) => { closeSelector(); navigate(to); };

  const filteredBrands = useMemo(
    () => (brands || []).filter((b) => b.name.toLowerCase().includes(q.toLowerCase())), [brands, q]);
  const filteredModels = useMemo(
    () => (models || []).filter((m) => !pt || m.powertrain === pt), [models, pt]);

  if (!selectorOpen) return null;
  const activeStep = step === 0 ? 0 : step - 1;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[70] grid place-items-center bg-ink/30 p-4 backdrop-blur-md" onClick={closeSelector}>
      <motion.div initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 26 }} role="dialog" aria-modal="true" aria-label="Sélecteur de véhicule" className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] bg-surface p-6 shadow-lift ring-1 ring-ink/10 sm:p-8" onClick={(e) => e.stopPropagation()}>
        <button onClick={closeSelector} className="absolute right-5 top-5 rounded-lg p-1 text-ink/55 hover:bg-ink/5" aria-label="Fermer"><X size={20} /></button>

        <div className="text-center">
          <span className="chip">Sélecteur de véhicule</span>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Trouvez votre <span className="text-gradient">véhicule</span></h2>
          {step === 0 && <p className="mt-2 text-ink/65">Sélectionnez votre véhicule pour obtenir un diagnostic et des produits adaptés.</p>}
        </div>

        {/* stepper */}
        <ol className="mx-auto mt-6 flex max-w-md items-center">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 items-center last:flex-none">
              <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${i < activeStep || step === 3 ? "bg-brand-500 text-white" : i === activeStep ? "bg-brand-700 text-white" : "bg-ink/5 text-ink/55"}`}>
                {i < activeStep || step === 3 ? <Check size={14} /> : i + 1}
              </span>
              <span className="ml-2 text-sm font-medium">{s}</span>
              {i < STEPS.length - 1 && <span className="mx-3 h-px flex-1 bg-ink/10" />}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="mt-8 text-center">
            <button className="btn-primary px-7 py-4 text-base" onClick={() => setStep(1)}><LayoutGrid size={18} /> Choisir ma marque</button>
            {stats && <p className="mt-4 text-sm text-ink/55">{stats.brands} marques · {stats.models} modèles disponibles</p>}
          </div>
        )}

        {step === 1 && (
          <div className="mt-6">
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input autoFocus className="input pl-10" placeholder="Rechercher une marque…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            {!brands ? <Spinner /> : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {filteredBrands.map((b) => (
                  <button key={b.id} onClick={() => pickBrand(b)} className="card p-4 text-left transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-soft">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 font-semibold text-brand-700">{b.name[0]}</div>
                    <div className="mt-2 font-semibold">{b.name}</div>
                    <div className="text-xs text-ink/55">{b.model_count} modèles</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 2 && brand && (
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><div className="text-lg font-bold">{brand.name}</div><div className="text-sm text-ink/55">{models ? `${models.length} modèles disponibles` : "…"}</div></div>
              <button onClick={() => setStep(1)} className="btn-ghost px-3 py-2"><ArrowLeft size={14} /> Changer de marque</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {["", "HEV", "PHEV", "EV"].map((p) => (
                <button key={p} onClick={() => setPt(p)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${pt === p ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink/10 text-ink/65"}`}>
                  {p ? POWERTRAIN[p] : "Tous"}
                </button>
              ))}
            </div>
            {!models ? <Spinner /> : (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {filteredModels.map((m) => (
                  <button key={m.id} onClick={() => pickModel(m)} className="card overflow-hidden text-left transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-soft">
                    <div className="bg-fog px-4 py-3"><CarIllustration body={m.body_type} className="h-20 w-full" /></div>
                    <div className="p-4">
                      <div className="font-semibold">{m.name}</div>
                      <div className="text-xs text-ink/55">{m.body_type} · {years(m)}</div>
                      <div className="mt-2 text-xs font-medium text-brand-700">{POWERTRAIN[m.powertrain]} · {m.battery_kwh} kWh</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 3 && chosen && (
          <div className="mt-8 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-600"><Check size={28} /></div>
            <p className="mt-3 text-lg font-bold">{chosen.label} enregistré</p>
            <p className="text-sm text-ink/55">Que souhaitez-vous faire ?</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <button className="btn-primary" onClick={() => go(`/diagnostic?model=${chosen.id}`)}><Stethoscope size={16} /> Diagnostic gratuit</button>
              <button className="btn-ghost" onClick={() => go(`/boutique?model=${chosen.id}`)}><ShoppingBag size={16} /> Batteries compatibles</button>
              <button className="btn-ghost" onClick={() => go(`/modeles/${chosen.slug}`)}>Fiche du modèle</button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
