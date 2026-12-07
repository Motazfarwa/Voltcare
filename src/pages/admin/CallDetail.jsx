import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FileAudio, Mail, PhoneCall, RefreshCw } from "lucide-react";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { INTENT, OUTCOME, SENTIMENT, SPEAKER, URGENCY, date, duration, mmss } from "../../lib/format";
import { ErrorBox, Spinner } from "../../components/ui";
import { SiteBadge } from "../../components/admin/kit";
import { scoreClass, urgencyClass } from "./CallsTable";

function List({ items, empty = "—" }) {
  if (!items?.length) return <p className="text-ink/45">{empty}</p>;
  return <ul className="space-y-1.5">{items.map((s) => <li key={s} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/30" />{s}</li>)}</ul>;
}

function Section({ title, children, className = "" }) {
  return (
    <section className={`card p-6 ${className}`}>
      <h3 className="text-[15px] font-semibold tracking-normal">{title}</h3>
      <div className="mt-3 text-[14px] leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}

export default function CallDetail() {
  const { id } = useParams();
  const { data: c, loading, error, setData } = useFetch(() => api.adminCall(id), [id]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [audio, setAudio] = useState(null);
  const [audioErr, setAudioErr] = useState(null);
  const player = useRef(null);

  useEffect(() => {
    if (!c?.recording_url) return;
    let url;
    api.adminCallAudio(c.id).then((u) => { url = u; setAudio(u); }).catch((e) => setAudioErr(e.message));
    return () => url && URL.revokeObjectURL(url);
  }, [c?.id, c?.recording_url]);

  const reprocess = async (transcribe) => {
    setBusy(true); setErr(null);
    try { setData(await api.adminReprocess(id, transcribe)); } catch (e) { setErr(e); } finally { setBusy(false); }
  };
  const seek = (s) => { if (player.current && s != null) { player.current.currentTime = s; player.current.play(); } };

  if (loading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  const r = c.report;
  const callback = r?.callback_number || (c.channel === "phone" ? c.from_number : "");
  const kind = c.channel === "web" ? "Assistant IA du site" : c.status === "missed" ? "Appel manqué" : c.status === "voicemail" ? "Message vocal" : "Appel client ↔ conseiller";

  return (
    <div className="mx-auto max-w-6xl">
      <Link to="/admin/appels" className="text-[14px] text-ink/50 hover:text-ink">← Appels</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3"><h1 className="text-[28px] font-extrabold tracking-[-0.03em]">{r?.customer_name || (c.channel === "web" ? "Visiteur web" : c.from_number)}</h1><SiteBadge site={c.site} /></div>
          <p className="mt-1 text-[14px] text-ink/55">
            {kind} · {date(c.started_at)} · {duration(c.duration_seconds)}
            {c.employee_number && ` · conseiller ${c.employee_number}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {callback && <a href={`tel:${callback}`} className="btn-primary py-2.5"><PhoneCall size={16} /> Rappeler {callback}</a>}
          {c.recording_url && <button onClick={() => reprocess(true)} disabled={busy} className="btn-ghost py-2.5"><FileAudio size={16} /> Re-transcrire</button>}
          <button onClick={() => reprocess(false)} disabled={busy} className="btn-ghost py-2.5"><RefreshCw size={16} className={busy ? "animate-spin" : ""} /> Ré-analyser et renvoyer</button>
        </div>
      </div>
      <div className="mt-4"><ErrorBox error={err} /></div>

      {c.recording_url && !audioErr && (
        <div className="card mt-6 flex flex-wrap items-center gap-4 p-4">
          <FileAudio className="text-brand-600" />
          {audio ? <audio ref={player} controls src={audio} className="h-10 flex-1" /> : <span className="text-[14px] text-ink/50">{audioErr || "Chargement de l'enregistrement…"}</span>}
          <span className="text-[13px] text-ink/45">Piste 1 : client · piste 2 : conseiller</span>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-6">
          {!r ? (
            <div className="card p-6 text-ink/55">
              {c.transcript_status === "pending" ? "Transcription et analyse en cours…" : "Rapport pas encore disponible."}
            </div>
          ) : (
            <>
              <section className="card p-6">
                {r.alerts?.length > 0 && (
                  <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-[13px] ring-1 ring-rose-200">
                    <span className="font-bold text-rose-700">À traiter</span>
                    {r.alerts.map((a) => <span key={a} className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-rose-700 ring-1 ring-rose-200">{a}</span>)}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 text-[13px]">
                  <span className={`num rounded-full px-3 py-1 font-semibold ${scoreClass(r.lead_score)}`}>Prospect {r.lead_score}/100</span>
                  {r.outcome && <span className="rounded-full bg-brand-50 px-3 py-1 font-medium text-brand-700">{OUTCOME[r.outcome]}</span>}
                  <span className="rounded-full bg-fog px-3 py-1 font-medium">{INTENT[r.caller_intent] || r.caller_intent}</span>
                  <span className={`rounded-full bg-fog px-3 py-1 font-medium ${urgencyClass[r.urgency]}`}>Urgence {(URGENCY[r.urgency] || "").toLowerCase()}</span>
                  <span className="rounded-full bg-fog px-3 py-1 font-medium">Client {(SENTIMENT[r.sentiment] || "").toLowerCase()}</span>
                </div>
                <h3 className="mt-5 text-[15px] font-semibold tracking-normal">Résumé</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{r.summary}</p>
                {r.vehicle && <p className="mt-3 text-[14px]"><span className="text-ink/50">Véhicule</span> {r.vehicle}</p>}
              </section>
              <Section title="Engagements pris envers le client"><List items={r.commitments} empty="Aucun engagement relevé." /></Section>
              <Section title="Actions recommandées"><List items={r.action_items} /></Section>
              {r.employee_score != null && (
                <section className="card p-6">
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-[15px] font-semibold tracking-normal">Évaluation du conseiller</h3>
                    <span className={`num text-[26px] font-semibold ${r.employee_score >= 75 ? "text-cell" : r.employee_score >= 50 ? "text-volt" : "text-alert"}`}>{r.employee_score}<span className="text-[15px] text-ink/40">/100</span></span>
                  </div>
                  <div className="mt-4 grid gap-5 text-[14px] sm:grid-cols-2">
                    <div><p className="mb-2 font-medium text-cell">Points forts</p><List items={r.employee_strengths} /></div>
                    <div><p className="mb-2 font-medium text-volt">À améliorer</p><List items={r.employee_improvements} /></div>
                  </div>
                </section>
              )}
              <div className={`flex items-start gap-3 rounded-[22px] p-4 text-[14px] ${r.email_sent ? "bg-cell/[.08] text-cell" : "bg-alert/[.07] text-alert"}`}>
                <Mail size={18} className="mt-0.5 shrink-0" />
                <div>{r.email_sent ? <>Rapport envoyé au gérant le {date(r.email_sent_at)}</> : <>Email non envoyé : {r.email_error}</>}</div>
              </div>
            </>
          )}
        </div>

        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold tracking-normal">Transcription</h3>
            {c.transcript_status === "failed" && <span className="text-[13px] text-alert">Échec : {c.transcript_error}</span>}
            {audioErr && c.transcript_status !== "failed" && <span className="text-[13px] text-ink/45">Audio non disponible ici</span>}
          </div>
          {c.messages.length === 0 ? <p className="mt-4 text-[14px] text-ink/50">Aucun échange enregistré.</p> : (
            <ol className="mt-5 space-y-4">
              {c.messages.map((m) => (
                <li key={m.id} className="grid grid-cols-[64px_1fr] gap-3">
                  <button onClick={() => seek(m.offset_seconds)} disabled={m.offset_seconds == null || !audio}
                    className="num h-fit rounded-full bg-fog px-2 py-1 text-[12px] text-ink/55 enabled:hover:bg-brand-50 enabled:hover:text-brand-700" title="Écouter ce passage">
                    {m.offset_seconds != null ? mmss(m.offset_seconds) : "—"}
                  </button>
                  <div>
                    <p className={`text-[13px] font-semibold ${m.role === "caller" ? "text-ink" : "text-brand-600"}`}>{SPEAKER[m.role] || m.role}</p>
                    <p className="mt-0.5 text-[15px] leading-relaxed text-ink/80">{m.content}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
