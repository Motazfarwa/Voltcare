import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Lightbulb } from "lucide-react";
import { api } from "../lib/api";
import { useFetch } from "../lib/useFetch";
import { ErrorBox, PageHeader, Severity, Spinner } from "../components/ui";

const CATS = { "": "Tous", voyant: "Voyants", autonomie: "Autonomie", puissance: "Puissance", thermique: "Thermique", charge: "Recharge" };

export default function Symptoms() {
  const { data, loading, error } = useFetch(() => api.symptoms());
  const [cat, setCat] = useState("");
  const [picked, setPicked] = useState([]);
  const list = (data || []).filter((s) => !cat || s.category === cat);
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <>
      <PageHeader chip="Symptômes" title="Que vous dit" highlight="votre batterie ?"
        subtitle="Cochez les symptômes que vous constatez, puis lancez un pré-diagnostic avec votre sélection." />
      <section className="container-x py-12">
        <div className="mb-6 flex flex-wrap gap-2">
          {Object.entries(CATS).map(([k, v]) => (
            <button key={k} onClick={() => setCat(k)} className={`rounded-full border px-4 py-1.5 text-sm font-medium ${cat === k ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 bg-white"}`}>{v}</button>
          ))}
        </div>
        <ErrorBox error={error} />
        {loading ? <Spinner /> : (
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((s) => (
              <label key={s.id} className={`card flex cursor-pointer gap-4 p-5 transition ${picked.includes(s.id) ? "border-brand-500 ring-4 ring-brand-500/10" : "hover:border-slate-300"}`}>
                <input type="checkbox" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} className="mt-1 h-5 w-5 accent-emerald-500" />
                <div>
                  <div className="flex flex-wrap items-center gap-3"><h3 className="font-bold">{s.title}</h3><Severity value={s.severity} /></div>
                  <p className="mt-1 text-sm text-slate-600">{s.description}</p>
                  <p className="mt-2 flex gap-1.5 text-sm text-brand-800"><Lightbulb size={16} className="mt-0.5 shrink-0" />{s.advice}</p>
                </div>
              </label>
            ))}
          </div>
        )}
        {picked.length > 0 && (
          <div className="sticky bottom-4 mt-6 flex justify-center">
            <Link to={`/diagnostic?symptoms=${picked.join(",")}`} className="btn-primary px-6 py-4 shadow-2xl">
              Diagnostiquer avec {picked.length} symptôme{picked.length > 1 ? "s" : ""} <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
