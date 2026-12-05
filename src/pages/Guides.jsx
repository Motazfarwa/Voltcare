import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock } from "lucide-react";
import { api } from "../lib/api";
import { useFetch } from "../lib/useFetch";
import { ErrorBox, PageHeader, Spinner } from "../components/ui";

export default function Guides() {
  const [cat, setCat] = useState("");
  const { data, loading, error } = useFetch(() => api.guides(cat), [cat]);
  return (
    <>
      <PageHeader chip="Guides" title="Comprendre et entretenir" highlight="votre batterie" />
      <section className="container-x py-12">
        <div className="mb-6 flex flex-wrap gap-2">
          {[["", "Tous"], ["diagnostic", "Diagnostic"], ["conseils", "Conseils"], ["entretien", "Entretien"], ["codes", "Codes défaut"]].map(([k, v]) => (
            <button key={k} onClick={() => setCat(k)} className={`rounded-full border px-4 py-1.5 text-sm font-medium ${cat === k ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 bg-white"}`}>{v}</button>
          ))}
        </div>
        <ErrorBox error={error} />
        {loading ? <Spinner /> : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.map((g) => (
              <Link key={g.id} to={`/guides/${g.slug}`} className="card flex flex-col p-6 transition hover:-translate-y-1 hover:shadow-soft">
                <span className="chip self-start capitalize">{g.category}</span>
                <h2 className="mt-3 text-lg font-bold">{g.title}</h2>
                <p className="mt-2 flex-1 text-sm text-slate-600">{g.excerpt}</p>
                <span className="mt-4 flex items-center gap-1 text-xs text-slate-500"><Clock size={14} /> {g.read_minutes} min de lecture</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
