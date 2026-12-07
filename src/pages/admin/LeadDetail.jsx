import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, Bot, CalendarPlus, Car, CheckCircle2, Euro, FilePlus2, FileText, Globe, Mail, MailOpen, MapPin, MessageSquare,
  MousePointerClick, Phone, PhoneCall, PhoneMissed, Receipt, RefreshCw, ShoppingBag, Sparkles, Stethoscope, UserPlus,
} from "lucide-react";
import { bo } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { APPT_KIND, DOC_STATUS, LEAD_SOURCE, LEAD_STATUS, ago, date, day, eur, hm } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Avatar, Btn, Loading, Panel, Pill, SiteBadge, inputCls } from "../../components/admin/kit";
import { usePhone } from "../../context/PhoneContext";

const EV = {
  created: [UserPlus, "bg-brand-50 text-brand-600"], visit: [MousePointerClick, "bg-violet-50 text-violet-600"],
  call: [PhoneCall, "bg-emerald-50 text-emerald-600"], missed_call: [PhoneMissed, "bg-rose-50 text-rose-500"],
  analysis: [Sparkles, "bg-brand-50 text-brand-600"], quote_created: [FilePlus2, "bg-sky-50 text-sky-600"],
  quote_sent: [FileText, "bg-sky-50 text-sky-600"], quote_accepted: [CheckCircle2, "bg-emerald-50 text-emerald-600"],
  invoice: [Receipt, "bg-amber-50 text-amber-600"], payment: [Euro, "bg-emerald-50 text-emerald-600"],
  email_in: [MailOpen, "bg-sky-50 text-sky-600"], email_out: [Mail, "bg-sky-50 text-sky-600"],
  chat: [Bot, "bg-violet-50 text-violet-600"], diagnostic: [Stethoscope, "bg-brand-50 text-brand-600"],
  order: [ShoppingBag, "bg-amber-50 text-amber-600"], appointment: [CalendarPlus, "bg-brand-50 text-brand-600"],
  note: [MessageSquare, "bg-slate-100 text-slate-600"], status: [RefreshCw, "bg-slate-100 text-slate-600"],
};
const PIPE = ["nouveau", "contacte", "devis_envoye", "gagne"];

function Pipeline({ status, onChange }) {
  const idx = PIPE.indexOf(status);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {PIPE.map((s, i) => {
        const on = status !== "perdu" && i <= idx;
        return (
          <button key={s} onClick={() => onChange(s)}
            className={`relative overflow-hidden rounded-lg px-3.5 py-2 text-[13px] font-semibold transition ${on ? "text-white" : "bg-ink/[.04] text-ink/55 hover:bg-ink/[.07]"}`}>
            {on && <motion.span layoutId={`pipe-${i}`} className={`absolute inset-0 ${s === "gagne" ? "bg-emerald-500" : "bg-brand-600"}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />}
            <span className="relative">{LEAD_STATUS[s].label}</span>
          </button>
        );
      })}
      <button onClick={() => onChange("perdu")} className={`rounded-lg px-3.5 py-2 text-[13px] font-semibold ${status === "perdu" ? "bg-slate-600 text-white" : "text-ink/45 hover:bg-ink/[.05]"}`}>Perdu</button>
    </div>
  );
}

export default function LeadDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data, loading, error, setData } = useFetch(() => bo.lead(id), [id]);
  const phone = usePhone();
  const [note, setNote] = useState("");
  const [err, setErr] = useState(null);
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const { lead: l, events, documents, appointments, calls } = data;

  const setStatus = async (status) => {
    try { const lead = await bo.patchLead(l.id, { status }); setData(await bo.lead(l.id).catch(() => ({ ...data, lead }))); } catch (e) { setErr(e); }
  };
  const addNote = async (e) => {
    e.preventDefault(); if (!note.trim()) return;
    try { const ev = await bo.addNote(l.id, note.trim()); setData({ ...data, events: [ev, ...events] }); setNote(""); } catch (x) { setErr(x); }
  };

  return (
    <div>
      <Link to="/admin/leads" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink/50 hover:text-ink"><ArrowLeft size={16} /> Leads</Link>

      <div className="mt-4 rounded-2xl bg-white p-6 shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06]">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar name={l.name} size={64} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[26px] font-extrabold tracking-[-0.03em]">{l.name}</h1>
              <Pill cls={LEAD_STATUS[l.status]?.cls}>{LEAD_STATUS[l.status]?.label}</Pill>
              <SiteBadge site={l.site} />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] text-ink/65">
              {l.phone && <span className="flex items-center gap-1.5"><Phone size={14} className="text-ink/40" />{l.phone}</span>}
              {l.email && <span className="flex items-center gap-1.5"><Mail size={14} className="text-ink/40" />{l.email}</span>}
              {l.city && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-ink/40" />{l.city}</span>}
              {l.vehicle && <span className="flex items-center gap-1.5"><Car size={14} className="text-ink/40" />{l.vehicle}</span>}
              <span className="flex items-center gap-1.5"><Globe size={14} className="text-ink/40" />{LEAD_SOURCE[l.source] || l.source}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {l.phone && (phone?.status === "ready"
              ? <Btn variant="ghost" onClick={() => phone.dial(l.phone)}><Phone size={16} /> Appeler</Btn>
              : <a href={`tel:${l.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[14px] font-semibold ring-1 ring-ink/[.12] hover:bg-fog"><Phone size={16} /> Appeler</a>)}
            {l.email && <Btn variant="ghost" onClick={() => nav(`/admin/mail?compose=1&to=${encodeURIComponent(l.email)}&lead=${l.id}`)}><Mail size={16} /> Email</Btn>}
            <Btn variant="ghost" onClick={() => nav(`/admin/calendrier?new=1&lead=${l.id}`)}><CalendarPlus size={16} /> Rendez-vous</Btn>
            <Btn onClick={() => nav(`/admin/documents/nouveau?kind=devis&lead=${l.id}`)}><FilePlus2 size={16} /> Créer un devis</Btn>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/[.06] pt-5">
          <Pipeline status={l.status} onChange={setStatus} />
          <div className="text-[13px] text-ink/50">Valeur estimée <span className="ml-1 text-[18px] font-extrabold text-ink">{l.value_estimate ? eur(l.value_estimate) : "—"}</span></div>
        </div>
        <ErrorBox error={err} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Historique" action={<span className="text-[13px] text-ink/45">{events.length} événements</span>}>
          <form onSubmit={addNote} className="mb-5 flex gap-2">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ajouter une note interne…" className={inputCls} />
            <Btn disabled={!note.trim()}>Ajouter</Btn>
          </form>
          <ol className="relative">
            <span className="absolute bottom-3 left-[17px] top-3 w-px bg-ink/[.08]" />
            <AnimatePresence initial={false}>
              {events.map((e) => {
                const [Icon, cls] = EV[e.kind] || EV.note;
                const link = e.ref_type === "document" && e.ref_id ? `/admin/documents/${e.ref_id}` : e.ref_type === "call" && e.ref_id ? `/admin/appels/${e.ref_id}` : null;
                return (
                  <motion.li key={e.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="relative flex gap-4 pb-5 last:pb-0">
                    <span className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-4 ring-white ${cls}`}><Icon size={16} /></span>
                    <div className="min-w-0 flex-1 pt-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        {link ? <Link to={link} className="font-semibold hover:text-brand-600">{e.title}</Link> : <span className="font-semibold">{e.title}</span>}
                        <span className="text-[12px] text-ink/45" title={date(e.created_at)}>{ago(e.created_at)}</span>
                      </div>
                      {e.detail && <p className={`mt-1 text-[14px] leading-relaxed text-ink/65 ${e.kind === "note" ? "rounded-xl bg-amber-50/70 px-3 py-2 ring-1 ring-amber-200/60" : ""}`}>{e.detail}</p>}
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        </Panel>

        <div className="space-y-6">
          <Panel title="Devis & factures" action={<Link to={`/admin/documents/nouveau?kind=devis&lead=${l.id}`} className="text-[13px] font-semibold text-brand-600">+ Devis</Link>} pad={false}>
            <ul className="px-3 pb-3 pt-2">
              {documents.length === 0 && <li className="px-2 py-3 text-[14px] text-ink/50">Aucun document.</li>}
              {documents.map((d) => (
                <li key={d.id}><Link to={`/admin/documents/${d.id}`} className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 hover:bg-fog">
                  <span className={`grid h-9 w-9 place-items-center rounded-xl ${d.kind === "devis" ? "bg-sky-50 text-sky-600" : "bg-amber-50 text-amber-600"}`}>{d.kind === "devis" ? <FileText size={16} /> : <Receipt size={16} />}</span>
                  <div className="min-w-0 flex-1"><div className="text-[14px] font-semibold">{d.number}</div><div className="text-[12px] text-ink/50">{day(d.issued_at)}</div></div>
                  <div className="text-right"><div className="text-[14px] font-bold tabular-nums">{eur(d.total)}</div><Pill cls={DOC_STATUS[d.status]?.cls}>{DOC_STATUS[d.status]?.label}</Pill></div>
                </Link></li>
              ))}
            </ul>
          </Panel>
          <Panel title="Rendez-vous" pad={false}>
            <ul className="px-3 pb-3 pt-2">
              {appointments.length === 0 && <li className="px-2 py-3 text-[14px] text-ink/50">Aucun rendez-vous.</li>}
              {appointments.map((a) => (
                <li key={a.id} className="flex items-center gap-3 rounded-xl px-2.5 py-2.5">
                  <div className="w-12 shrink-0 rounded-xl bg-ink/[.04] py-1 text-center"><div className="text-[11px] font-semibold uppercase text-ink/45">{new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(new Date(a.start))}</div><div className="text-[17px] font-extrabold leading-none">{new Date(a.start).getDate()}</div></div>
                  <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-semibold">{APPT_KIND[a.kind]?.label || a.kind}</div><div className="truncate text-[12px] text-ink/50">{hm(a.start)} · {a.location}</div></div>
                  {a.done && <CheckCircle2 size={16} className="text-emerald-500" />}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Appels" pad={false}>
            <ul className="px-3 pb-3 pt-2">
              {calls.length === 0 && <li className="px-2 py-3 text-[14px] text-ink/50">Aucun appel.</li>}
              {calls.map((c) => (
                <li key={c.id}><Link to={`/admin/appels/${c.id}`} className="block rounded-xl px-2.5 py-2.5 hover:bg-fog">
                  <div className="flex items-center justify-between text-[13px]"><span className="font-semibold">{date(c.started_at)}</span>{c.employee_score != null && <span className="text-ink/50">Conseiller <b className="text-ink">{c.employee_score}/100</b></span>}</div>
                  <p className="mt-1 line-clamp-2 text-[13px] text-ink/60">{c.summary || (c.status === "missed" ? "Appel manqué" : "—")}</p>
                </Link></li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
