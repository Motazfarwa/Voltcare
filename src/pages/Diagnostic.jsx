import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Car, Check, Plus, X } from "lucide-react";
import { api } from "../lib/api";
import { POWERTRAIN } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import { ErrorBox, PageHeader, Severity } from "../components/ui";

const STEPS = ["Véhicule", "Utilisation", "Symptômes", "Codes défaut"];

export default function Diagnostic() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { vehicle, openSelector } = useVehicle();
  const [step, setStep] = useState(0);
  const [symptoms, setSymptoms] = useState([]);
  const [form, setForm] = useState({
    vehicle_year: "", mileage_km: "",
    symptom_ids: (params.get("symptoms") || "").split(",").filter(Boolean).map(Number),
    fault_codes: (params.get("codes") || "").split(",").filter(Boolean).map((c) => c.toUpperCase()),
  });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => { api.symptoms().then(setSymptoms).catch(setError); }, []);
  useEffect(() => { if (vehicle && !form.vehicle_year) setForm((f) => ({ ...f, vehicle_year: vehicle.year_start })); }, [vehicle]); // eslint-disable-line

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const toggleSymptom = (id) => set("symptom_ids", form.symptom_ids.includes(id) ? form.symptom_ids.filter((x) => x !== id) : [...form.symptom_ids, id]);
  const addCode = () => {
    const c = code.trim().toUpperCase();
    if (c && !form.fault_codes.includes(c)) set("fault_codes", [...form.fault_codes, c]);
    setCode("");
  };

  const submit = async () => {
    setBusy(true); setError(null);
    try {
      const modelId = vehicle?.id ?? (params.get("model") ? Number(params.get("model")) : null);
      const r = await api.runDiagnostic({
        vehicle_model_id: modelId,
        vehicle_year: form.vehicle_year ? Number(form.vehicle_year) : null,
        mileage_km: form.mileage_km ? Number(form.mileage_km) : null,
        symptom_ids: form.symptom_ids,
        fault_codes: form.fault_codes,
      });
      navigate(`/diagnostic/${r.reference}`);
    } catch (e) { setError(e); setBusy(false); }
  };

  return (
    <>
      <PageHeader chip="Diagnostic gratuit" title="Votre pré-diagnostic" highlight="en 2 minutes"
        subtitle="Résultat immédiat : score de santé, explication et fourchette de prix. Sans inscription." />
      <section className="container-x max-w-3xl py-12">
        <ol className="mb-8 grid grid-cols-4 gap-2">
          {STEPS.map((s, i) => (
            <li key={s}>
              <div className={`h-1.5 rounded-full ${i <= step ? "bg-gradient-to-r from-brand-700 to-brand-500" : "bg-slate-200"}`} />
              <div className={`mt-2 text-xs font-semibold ${i <= step ? "text-brand-700" : "text-slate-400"}`}>{i + 1}. {s}</div>
            </li>
          ))}
        </ol>

        <div className="card p-6 sm:p-8">
          {step === 0 && (
            <div>
              <h2 className="text-xl font-bold">Quel est votre véhicule ?</h2>
              {vehicle ? (
                <div className="mt-5 flex items-center gap-4 rounded-2xl border border-brand-500 bg-brand-50 p-4">
                  <Car className="text-brand-700" />
                  <div className="flex-1"><div className="font-bold">{vehicle.label}</div><div className="text-sm text-slate-600">{POWERTRAIN[vehicle.powertrain]} · {vehicle.battery_kwh} kWh</div></div>
                  <button onClick={openSelector} className="text-sm font-semibold text-brand-700 underline">Changer</button>
                </div>
              ) : (
                <button onClick={openSelector} className="btn-ghost mt-5 w-full py-5"><Car size={18} /> Sélectionner mon véhicule</button>
              )}
              <p className="mt-3 text-xs text-slate-500">Votre véhicule n'est pas listé ? Continuez quand même, nous l'identifierons lors du rappel.</p>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <h2 className="text-xl font-bold sm:col-span-2">Âge et utilisation</h2>
              <div><label className="label">Année de mise en circulation</label>
                <input type="number" className="input" min="1997" max="2030" value={form.vehicle_year} onChange={(e) => set("vehicle_year", e.target.value)} placeholder="2015" /></div>
              <div><label className="label">Kilométrage</label>
                <input type="number" className="input" min="0" step="1000" value={form.mileage_km} onChange={(e) => set("mileage_km", e.target.value)} placeholder="150000" /></div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold">Que constatez-vous ?</h2>
              <p className="text-sm text-slate-500">Plusieurs choix possibles. Aucun symptôme ? Passez à l'étape suivante.</p>
              <div className="mt-5 grid gap-2">
                {symptoms.map((s) => {
                  const on = form.symptom_ids.includes(s.id);
                  return (
                    <button key={s.id} onClick={() => toggleSymptom(s.id)} className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${on ? "border-brand-500 bg-brand-50" : "border-slate-200 hover:border-slate-300"}`}>
                      <span className={`grid h-5 w-5 place-items-center rounded-md border ${on ? "border-brand-500 bg-brand-500 text-white" : "border-slate-300"}`}>{on && <Check size={14} />}</span>
                      <span className="flex-1 text-sm font-medium">{s.title}</span><Severity value={s.severity} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl font-bold">Avez-vous des codes défaut ?</h2>
              <p className="text-sm text-slate-500">Lus par une valise OBD ou indiqués par votre garage (facultatif).</p>
              <div className="mt-5 flex gap-2">
                <input className="input font-mono uppercase" placeholder="P0A80" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCode())} />
                <button onClick={addCode} className="btn-ghost"><Plus size={16} /> Ajouter</button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {form.fault_codes.map((c) => (
                  <span key={c} className="inline-flex items-center gap-1 rounded-lg bg-ink px-3 py-1.5 font-mono text-sm text-white">
                    {c}<button onClick={() => set("fault_codes", form.fault_codes.filter((x) => x !== c))} aria-label="Retirer"><X size={14} /></button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6"><ErrorBox error={error} /></div>
          <div className="mt-8 flex justify-between">
            <button className="btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> Retour</button>
            {step < 3
              ? <button className="btn-primary" onClick={() => setStep(step + 1)}>Continuer <ArrowRight size={16} /></button>
              : <button className="btn-primary" disabled={busy} onClick={submit}>{busy ? "Analyse…" : "Voir mon résultat"} <ArrowRight size={16} /></button>}
          </div>
        </div>
      </section>
    </>
  );
}
