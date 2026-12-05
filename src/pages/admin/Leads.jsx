import { useState } from "react";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { STATUS, VERDICT, date, eur } from "../../lib/format";
import { ErrorBox, Spinner } from "../../components/ui";

const LEAD_STATUSES = ["new", "contacted", "booked", "closed"];

function StatusSelect({ value, onChange }) {
  return (
    <select className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs" value={value} onChange={(e) => onChange(e.target.value)}>
      {LEAD_STATUSES.map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}
    </select>
  );
}

export default function Leads() {
  const [tab, setTab] = useState("diag");
  const diags = useFetch(() => api.adminDiagnostics());
  const contacts = useFetch(() => api.adminContacts());

  const setDiag = async (id, status) => {
    const u = await api.adminDiagnosticStatus(id, status);
    diags.setData(diags.data.map((d) => (d.id === id ? { ...d, status: u.status } : d)));
  };
  const setContact = async (id, status) => {
    const u = await api.adminContactStatus(id, status);
    contacts.setData(contacts.data.map((d) => (d.id === id ? u : d)));
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Prospects</h1>
      <div className="mt-4 flex gap-2">
        {[["diag", "Pré-diagnostics"], ["contact", "Formulaires de contact"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${tab === k ? "bg-brand-700 text-white" : "bg-white ring-1 ring-slate-200"}`}>{l}</button>
        ))}
      </div>

      {tab === "diag" && (
        <div className="mt-6">
          <ErrorBox error={diags.error} />
          {diags.loading ? <Spinner /> : (
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500"><tr><th className="p-3">Date</th><th className="p-3">Réf.</th><th className="p-3">Véhicule</th><th className="p-3">Score</th><th className="p-3">Verdict</th><th className="p-3">Estimation</th><th className="p-3">Client</th><th className="p-3">Statut</th></tr></thead>
                <tbody>
                  {diags.data.map((d) => (
                    <tr key={d.id} className="border-t border-slate-100">
                      <td className="whitespace-nowrap p-3">{date(d.created_at)}</td>
                      <td className="p-3 font-mono text-xs">{d.reference}</td>
                      <td className="p-3">{d.vehicle_model?.name || "—"} {d.vehicle_year || ""}</td>
                      <td className="p-3 font-bold">{d.health_score}</td>
                      <td className={`p-3 ${VERDICT[d.verdict].color}`}>{VERDICT[d.verdict].label}</td>
                      <td className="whitespace-nowrap p-3">{d.estimate_max ? `${eur(d.estimate_min)} – ${eur(d.estimate_max)}` : "—"}</td>
                      <td className="p-3">{d.customer_name ? <><div className="font-medium">{d.customer_name}</div><a className="text-xs text-brand-700" href={`tel:${d.phone}`}>{d.phone}</a></> : <span className="text-slate-400">anonyme</span>}</td>
                      <td className="p-3"><StatusSelect value={d.status} onChange={(s) => setDiag(d.id, s)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "contact" && (
        <div className="mt-6 space-y-3">
          <ErrorBox error={contacts.error} />
          {contacts.loading ? <Spinner /> : contacts.data.map((c) => (
            <div key={c.id} className="card flex flex-wrap items-start gap-4 p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><b>{c.name}</b><span className="chip">{c.request_type}</span>{c.wants_callback && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">Rappel demandé</span>}</div>
                <div className="mt-1 text-sm text-slate-500">{c.email} · <a className="text-brand-700" href={`tel:${c.phone}`}>{c.phone}</a> · {c.city} · {c.vehicle}</div>
                {c.message && <p className="mt-2 text-sm text-slate-700">{c.message}</p>}
                <div className="mt-1 text-xs text-slate-400">{date(c.created_at)}</div>
              </div>
              <StatusSelect value={c.status} onChange={(s) => setContact(c.id, s)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
