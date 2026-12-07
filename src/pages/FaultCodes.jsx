import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowRight, CarFront, ChevronDown, Search } from "lucide-react";
import { api } from "../lib/api";
import { ErrorBox, PageHeader, Severity, Spinner } from "../components/ui";

export default function FaultCodes() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => api.faultCodes(q).then(setData).catch(setError), 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <>
      <PageHeader chip="Codes défaut" title="Décodez vos" highlight="codes OBD"
        subtitle="Tapez le code affiché par votre valise ou votre garagiste (ex : P0A80) pour comprendre sa signification.">
        <div className="relative mx-auto max-w-md">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
          <input className="input py-3.5 pl-11 uppercase" placeholder="P0A80, P3000…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </PageHeader>
      <section className="container-x max-w-4xl py-12">
        <ErrorBox error={error} />
        {!data ? <Spinner /> : data.length === 0 ? (
          <div className="card p-8 text-center text-ink/65">
            Code non répertorié. <Link className="font-semibold text-brand-700" to={`/diagnostic?codes=${q}`}>Lancez un diagnostic</Link> : nos techniciens l'analyseront.
          </div>
        ) : (
          <div className="space-y-3">
            {data.map((c) => (
              <div key={c.id} className="card overflow-hidden">
                <button onClick={() => setOpenId(openId === c.id ? null : c.id)} className="flex w-full items-center gap-4 p-5 text-left">
                  <span className="rounded-lg bg-brand-50 px-3 py-1.5 font-mono text-sm font-bold text-brand-700 ring-1 ring-brand-600/20">{c.code}</span>
                  <span className="flex-1 font-semibold">{c.title}</span>
                  <Severity value={c.severity} />
                  <ChevronDown size={18} className={`transition ${openId === c.id ? "rotate-180" : ""}`} />
                </button>
                {openId === c.id && (
                  <div className="border-t border-ink/5 px-5 pb-5 pt-4 text-sm">
                    <p className="text-ink/80">{c.description}</p>
                    <div className={`mt-3 flex items-center gap-2 rounded-xl p-3 font-medium ${c.can_drive ? "bg-volt/20 text-volt" : "bg-alert/5 text-alert"}`}>
                      {c.can_drive ? <CarFront size={16} /> : <AlertTriangle size={16} />}
                      {c.can_drive ? "Vous pouvez rouler prudemment jusqu'au diagnostic." : "Déconseillé de rouler : faites contrôler avant toute utilisation."}
                    </div>
                    <h4 className="mt-4 font-semibold">Causes possibles</h4>
                    <ul className="mt-1 list-disc pl-5 text-ink/65">{c.possible_causes.map((x) => <li key={x}>{x}</li>)}</ul>
                    <h4 className="mt-4 font-semibold">Notre recommandation</h4>
                    <p className="text-ink/65">{c.recommended_action}</p>
                    <Link to={`/diagnostic?codes=${c.code}`} className="btn-primary mt-4">Diagnostic avec ce code <ArrowRight size={16} /></Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
