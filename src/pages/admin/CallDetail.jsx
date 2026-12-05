import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Bot, Mail, PhoneCall, RefreshCw, User } from "lucide-react";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { INTENT, STATUS, date, duration } from "../../lib/format";
import { ErrorBox, Spinner } from "../../components/ui";
import { scoreClass, urgencyClass } from "./CallsTable";

export default function CallDetail() {
  const { id } = useParams();
  const { data: c, loading, error, setData } = useFetch(() => api.adminCall(id), [id]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const reprocess = async () => {
    setBusy(true); setErr(null);
    try { setData(await api.adminReprocess(id)); } catch (e) { setErr(e); } finally { setBusy(false); }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  const r = c.report;
  const callback = r?.callback_number || (c.channel === "phone" ? c.from_number : "");

  return (
    <div>
      <Link to="/admin/appels" className="text-sm text-slate-500">← Appels</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">{r?.customer_name || (c.channel === "web" ? "Visiteur web" : c.from_number)}</h1>
          <p className="text-sm text-slate-500">{c.channel === "phone" ? "Appel téléphonique" : "Assistant web"} · {date(c.started_at)} · {duration(c.duration_seconds)} · {STATUS[c.status]}</p>
        </div>
        <div className="flex gap-2">
          {callback && <a href={`tel:${callback}`} className="btn-primary py-2.5"><PhoneCall size={16} /> Rappeler {callback}</a>}
          <button onClick={reprocess} disabled={busy} className="btn-ghost py-2.5"><RefreshCw size={16} className={busy ? "animate-spin" : ""} /> Ré-analyser & renvoyer</button>
        </div>
      </div>
      <div className="mt-4"><ErrorBox error={err} /></div>

      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <div className="space-y-4 xl:col-span-2">
          {!r ? <div className="card p-6 text-slate-500">Analyse en cours ou appel non terminé…</div> : (
            <>
              <div className="card p-5">
                <div className="flex flex-wrap gap-2 text-sm">
                  <span className={`rounded-full px-3 py-1 font-bold ${scoreClass(r.lead_score)}`}>Score {r.lead_score}/100</span>
                  <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">{INTENT[r.caller_intent] || r.caller_intent}</span>
                  <span className={`rounded-full bg-slate-100 px-3 py-1 font-semibold ${urgencyClass[r.urgency]}`}>Urgence {r.urgency}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold">{r.sentiment}</span>
                </div>
                <h3 className="mt-4 font-bold">Résumé IA</h3>
                <p className="mt-1 text-sm leading-6 text-slate-700">{r.summary}</p>
                {r.vehicle && <p className="mt-3 text-sm"><b>Véhicule :</b> {r.vehicle}</p>}
              </div>
              <div className="card p-5">
                <h3 className="font-bold">Symptômes</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">{r.symptoms.length ? r.symptoms.map((s) => <li key={s}>{s}</li>) : <li>—</li>}</ul>
                <h3 className="mt-4 font-bold">Actions recommandées</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">{r.action_items.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
              <div className={`card flex items-start gap-3 p-4 text-sm ${r.email_sent ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"}`}>
                <Mail size={18} className={r.email_sent ? "text-emerald-600" : "text-rose-600"} />
                <div>{r.email_sent ? <>Rapport envoyé au gérant le {date(r.email_sent_at)}</> : <>Email non envoyé : {r.email_error}</>}</div>
              </div>
            </>
          )}
          {c.recording_url && (
            <div className="card p-5"><h3 className="mb-2 font-bold">Enregistrement</h3><audio controls src={c.recording_url} className="w-full" /></div>
          )}
        </div>

        <div className="card p-5 xl:col-span-3">
          <h3 className="font-bold">Transcription complète</h3>
          <div className="mt-4 space-y-3">
            {c.messages.map((m) => (
              <div key={m.id} className={`flex gap-3 ${m.role === "caller" ? "flex-row-reverse" : ""}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${m.role === "agent" ? "bg-brand-50 text-brand-700" : "bg-slate-100"}`}>{m.role === "agent" ? <Bot size={16} /> : <User size={16} />}</span>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "caller" ? "bg-brand-700 text-white" : "bg-slate-50"}`}>
                  {m.content}<div className={`mt-1 text-[10px] ${m.role === "caller" ? "text-white/70" : "text-slate-400"}`}>{date(m.created_at)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
