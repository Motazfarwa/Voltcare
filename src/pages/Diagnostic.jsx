import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Car, Check, Plus, X } from "lucide-react";
import { api } from "../lib/api";
import { POWERTRAIN, eur } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import { ErrorBox, PageHeader, Severity } from "../components/ui";

/** Demande de diagnostic en UN seul formulaire : véhicule, symptômes et coordonnées, puis page de remerciement. */
export default function Diagnostic() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { vehicle, openSelector } = useVehicle();
  const [symptoms, setSymptoms] = useState([]);
  const [form, setForm] = useState({
    vehicle_year: "", mileage_km: "",
    symptom_ids: (params.get("symptoms") || "").split(",").filter(Boolean).map(Number),
    fault_codes: (params.get("codes") || "").split(",").filter(Boolean).map((c) => c.toUpperCase()),
    customer_name: "", phone: "", email: "", city: "", notes: "",
  });
  const [otherOn, setOtherOn] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => { api.symptoms().then((r) => setSymptoms(Array.isArray(r) ? r : [])).catch(setError); }, []);
  useEffect(() => { if (vehicle && !form.vehicle_year) setForm((f) => ({ ...f, vehicle_year: vehicle.year_start })); }, [vehicle]); // eslint-disable-line

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const toggleSymptom = (id) => set("symptom_ids", form.symptom_ids.includes(id) ? form.symptom_ids.filter((x) => x !== id) : [...form.symptom_ids, id]);
  const addCode = () => {
    const c = code.trim().toUpperCase();
    if (c && !form.fault_codes.includes(c)) set("fault_codes", [...form.fault_codes, c]);
    setCode("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const modelId = vehicle?.id ?? (params.get("model") ? Number(params.get("model")) : null);
      const r = await api.runDiagnostic({
        vehicle_model_id: modelId,
        vehicle_year: form.vehicle_year ? Number(form.vehicle_year) : null,
        mileage_km: form.mileage_km ? Number(form.mileage_km) : null,
        symptom_ids: form.symptom_ids,
        fault_codes: form.fault_codes,
        customer_name: form.customer_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        city: form.city.trim() || null,
        notes: otherOn && form.notes.trim() ? form.notes.trim() : null,
      });
      const reference = r.reference || "";
      try {
        sessionStorage.setItem("thanks", JSON.stringify({
          kind: "diagnostic",
          reference,
          firstName: form.customer_name.trim().split(" ")[0],
          vehicle: vehicle ? `${vehicle.label}${form.vehicle_year ? ` · ${form.vehicle_year}` : ""}` : "",
          estimate: r.estimate_min != null ? `${eur(r.estimate_min)} – ${eur(r.estimate_max)}` : "",
        }));
      } catch { /* stockage bloqué : la page affichera quand même la référence */ }
     window.location.assign("/diagnostic/merci/?ref=" + encodeURIComponent(reference));
    } catch (err) { setError(err); setBusy(false); }
  };

  return (
    <>
      <PageHeader chip="Demande de devis" title="Votre demande de" highlight="devis"
        subtitle="Un seul formulaire : votre véhicule, ce que vous constatez et vos coordonnées. Un conseiller vous rappelle." />
      <section className="container-x max-w-3xl py-12">
        <form onSubmit={submit} className="card grid gap-8 p-6 sm:p-8">
          <div>
            <h2 className="text-xl font-bold">1. Votre véhicule</h2>
            {vehicle ? (
              <div className="mt-4 flex items-center gap-4 rounded-2xl border border-brand-500 bg-brand-50 p-4">
                <Car className="text-brand-700" />
                <div className="flex-1"><div className="font-bold">{vehicle.label}</div><div className="text-sm text-ink/65">{POWERTRAIN[vehicle.powertrain]} · {vehicle.battery_kwh} kWh</div></div>
                <button type="button" onClick={openSelector} className="text-sm font-semibold text-brand-700 underline">Changer</button>
              </div>
            ) : (
              <button type="button" onClick={openSelector} className="btn-ghost mt-4 w-full py-5"><Car size={18} /> Sélectionner mon véhicule</button>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><label className="label">Année de mise en circulation</label>
                <input type="number" className="input" min="1997" max="2030" value={form.vehicle_year} onChange={(e) => set("vehicle_year", e.target.value)} placeholder="2015" /></div>
              <div><label className="label">Kilométrage</label>
                <input type="number" className="input" min="0" step="1000" value={form.mileage_km} onChange={(e) => set("mileage_km", e.target.value)} placeholder="150000" /></div>
            </div>
            <p className="mt-2 text-xs text-ink/55">Votre véhicule n'est pas listé ? Envoyez quand même, nous l'identifierons lors du rappel.</p>
          </div>

          <div>
            <h2 className="text-xl font-bold">2. Que constatez-vous ?</h2>
            <p className="text-sm text-ink/55">Plusieurs choix possibles (facultatif).</p>
            <div className="mt-4 grid gap-2">
              {symptoms.map((s) => {
                const on = form.symptom_ids.includes(s.id);
                return (
                  <button type="button" key={s.id} onClick={() => toggleSymptom(s.id)} className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${on ? "border-brand-500 bg-brand-50" : "border-ink/10 hover:border-ink/25"}`}>
                    <span className={`grid h-5 w-5 place-items-center rounded-md border ${on ? "border-brand-500 bg-brand-500 text-white" : "border-ink/25"}`}>{on && <Check size={14} />}</span>
                    <span className="flex-1 text-sm font-medium">{s.title}</span><Severity value={s.severity} />
                  </button>
                );
              })}
                <button type="button" onClick={() => setOtherOn(!otherOn)} className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${otherOn ? "border-brand-500 bg-brand-50" : "border-ink/10 hover:border-ink/25"}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-md border ${otherOn ? "border-brand-500 bg-brand-500 text-white" : "border-ink/25"}`}>{otherOn && <Check size={14} />}</span>
                <span className="flex-1 text-sm font-medium">Autre</span>
              </button>
              {otherOn && (
                <textarea className="input min-h-[96px]" maxLength={1000} value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Décrivez ce que vous constatez (bruit, voyant, message à l'écran…)" autoFocus />
              )}
            </div>
            <label className="label mt-5">Codes défaut (facultatif)</label>
            <div className="flex gap-2">
              <input className="input font-mono uppercase" placeholder="P0A80" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCode())} />
              <button type="button" onClick={addCode} className="btn-ghost"><Plus size={16} /> Ajouter</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {form.fault_codes.map((c) => (
                <span key={c} className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 font-mono text-sm text-brand-700 ring-1 ring-brand-600/20">
                  {c}<button type="button" onClick={() => set("fault_codes", form.fault_codes.filter((x) => x !== c))} aria-label="Retirer"><X size={14} /></button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold">3. Vos coordonnées</h2>
            <p className="text-sm text-ink/55">Un conseiller vous rappelle pour fixer votre diagnostic.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><label className="label">Nom complet *</label>
                <input required className="input" value={form.customer_name} onChange={(e) => set("customer_name", e.target.value)} placeholder="Jean Dupont" /></div>
              <div><label className="label">Téléphone *</label>
                <input required type="tel" className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="06 12 34 56 78" /></div>
              <div><label className="label">E-mail</label>
                <input type="email" className="input" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="vous@exemple.fr" /></div>
              <div><label className="label">Ville</label>
                <input className="input" value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Paris" /></div>
            </div>
          </div>

          <ErrorBox error={error} />
          <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? "Envoi…" : "Envoyer ma demande"} <ArrowRight size={16} /></button>
        </form>
      </section>
    </>
  );
}
