import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarPlus, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { bo } from "../../lib/api";
import { APPT_KIND, hm } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Btn, Field, Modal, PageHead, inputCls } from "../../components/admin/kit";

const H0 = 8, H1 = 19, ROW = 56;
const startOfWeek = (d) => { const x = new Date(d); const k = (x.getDay() + 6) % 7; x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - k); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const sameDay = (a, b) => a.toDateString() === b.toDateString();
function lanes(list) {
  const sorted = [...list].sort((a, b) => new Date(a.start) - new Date(b.start));
  const ends = []; const out = [];
  let group = [], groupEnd = 0;
  const flush = () => { const n = Math.max(...group.map((g) => g.lane)) + 1; group.forEach((g) => out.push({ ...g, n })); group = []; ends.length = 0; };
  for (const a of sorted) {
    const s = +new Date(a.start), e = +new Date(a.end);
    if (group.length && s >= groupEnd) flush();
    let lane = ends.findIndex((x) => x <= s);
    if (lane < 0) { lane = ends.length; ends.push(e); } else ends[lane] = e;
    group.push({ a, lane }); groupEnd = Math.max(groupEnd, e);
  }
  if (group.length) flush();
  return out;
}
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function NewAppt({ open, onClose, onCreated, presetLead, presetDate }) {
  const [leads, setLeads] = useState([]);
  const [f, setF] = useState({});
  const [err, setErr] = useState(null);
  useEffect(() => {
    if (!open) return;
    bo.leads().then((l) => setLeads(l.slice(0, 200))).catch(() => {});
    setF({ lead_id: presetLead || "", kind: "diagnostic", day: iso(presetDate || new Date()), time: "10:00", dur: 60, location: "Atelier Lyon 7e", notes: "" });
  }, [open, presetLead, presetDate]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr(null);
    const lead = leads.find((l) => String(l.id) === String(f.lead_id));
    const start = new Date(`${f.day}T${f.time}:00`);
    const end = new Date(start.getTime() + f.dur * 60000);
    try {
      const a = await bo.createAppointment({ lead_id: lead?.id ?? null, kind: f.kind, title: `${APPT_KIND[f.kind].label}${lead ? ` – ${lead.name}` : ""}`,
        start: start.toISOString(), end: end.toISOString(), location: f.location, notes: f.notes || lead?.vehicle || "" });
      onCreated(a);
    } catch (x) { setErr(x); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Nouveau rendez-vous" width={560}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Client" className="sm:col-span-2">
          <select className={inputCls} value={f.lead_id || ""} onChange={set("lead_id")}>
            <option value="">— Sans client —</option>
            {leads.map((l) => <option key={l.id} value={l.id}>{l.name}{l.vehicle ? ` · ${l.vehicle.split(" · ")[0]}` : ""}</option>)}
          </select>
        </Field>
        <Field label="Type">
          <select className={inputCls} value={f.kind} onChange={set("kind")}>{Object.entries(APPT_KIND).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        </Field>
        <Field label="Durée"><select className={inputCls} value={f.dur} onChange={set("dur")}>{[[30, "30 min"], [60, "1 h"], [90, "1 h 30"], [120, "2 h"], [180, "3 h"]].map(([m, t]) => <option key={m} value={m}>{t}</option>)}</select></Field>
        <Field label="Date"><input type="date" className={inputCls} value={f.day || ""} onChange={set("day")} /></Field>
        <Field label="Heure"><input type="time" step="900" className={inputCls} value={f.time || ""} onChange={set("time")} /></Field>
        <Field label="Lieu" className="sm:col-span-2"><input className={inputCls} value={f.location || ""} onChange={set("location")} /></Field>
        <Field label="Notes" className="sm:col-span-2"><input className={inputCls} value={f.notes || ""} onChange={set("notes")} placeholder="Ex. : apporter le carnet d'entretien" /></Field>
        <div className="sm:col-span-2"><ErrorBox error={err} /></div>
        <div className="flex justify-end gap-2 sm:col-span-2"><Btn type="button" variant="ghost" onClick={onClose}>Annuler</Btn><Btn>Créer le rendez-vous</Btn></div>
      </form>
    </Modal>
  );
}

export default function Calendar() {
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const [week, setWeek] = useState(() => startOfWeek(new Date()));
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);
  const [open, setOpen] = useState(params.get("new") === "1");
  const [presetDate, setPresetDate] = useState(null);
  useEffect(() => { if (params.get("new") === "1") setOpen(true); }, [params]);
  useEffect(() => {
    bo.appointments({ start: week.toISOString(), end: addDays(week, 7).toISOString() }).then(setItems).catch(setErr);
  }, [week]);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(week, i)), [week]);
  const today = new Date();
  const fmtRange = `${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" }).format(days[0])} – ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(days[6])}`;
  const nowTop = ((today.getHours() + today.getMinutes() / 60) - H0) * ROW;

  return (
    <div>
      <PageHead title="Calendrier" sub={`${items.length} rendez-vous cette semaine`}>
        <div className="flex items-center rounded-xl bg-white ring-1 ring-ink/[.1]">
          <button aria-label="Semaine précédente" className="p-2.5 hover:bg-fog" onClick={() => setWeek(addDays(week, -7))}><ChevronLeft size={17} /></button>
          <button className="border-x border-ink/[.08] px-3.5 py-2 text-[14px] font-semibold hover:bg-fog" onClick={() => setWeek(startOfWeek(new Date()))}>Aujourd'hui</button>
          <button aria-label="Semaine suivante" className="p-2.5 hover:bg-fog" onClick={() => setWeek(addDays(week, 7))}><ChevronRight size={17} /></button>
        </div>
        <Btn onClick={() => { setPresetDate(null); setOpen(true); }}><CalendarPlus size={16} /> Nouveau rendez-vous</Btn>
      </PageHead>
      <ErrorBox error={err} />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[16px] font-bold capitalize">{fmtRange}</p>
        <div className="flex flex-wrap gap-3 text-[12px] text-ink/60">{Object.values(APPT_KIND).map((k) => <span key={k.label} className="flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-full ${k.dot}`} />{k.label}</span>)}</div>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06]">
        <div className="min-w-[900px]">
          <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-ink/[.06]">
            <div />
            {days.map((d) => {
              const t = sameDay(d, today);
              return (
                <div key={d.toISOString()} className="border-l border-ink/[.05] px-3 py-3 text-center">
                  <div className={`text-[12px] font-semibold capitalize ${t ? "text-brand-600" : "text-ink/45"}`}>{new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(d)}</div>
                  <div className={`mx-auto mt-1 grid h-9 w-9 place-items-center rounded-full text-[17px] font-extrabold ${t ? "bg-brand-600 text-white" : ""}`}>{d.getDate()}</div>
                </div>
              );
            })}
          </div>
          <div className="relative grid grid-cols-[60px_repeat(7,1fr)]">
            <div>{Array.from({ length: H1 - H0 }, (_, i) => <div key={i} style={{ height: ROW }} className="pr-2 pt-1 text-right text-[11px] font-medium text-ink/40">{H0 + i}:00</div>)}</div>
            {days.map((d, di) => (
              <div key={di} className={`relative border-l border-ink/[.05] ${sameDay(d, today) ? "bg-brand-50/30" : ""}`}
                onDoubleClick={() => { setPresetDate(d); setOpen(true); }}>
                {Array.from({ length: H1 - H0 }, (_, i) => <div key={i} style={{ height: ROW }} className="border-t border-ink/[.045]" />)}
                {lanes(items.filter((a) => sameDay(new Date(a.start), d))).map(({ a, lane, n }, i) => {
                  const s = new Date(a.start), e = new Date(a.end);
                  const top = ((s.getHours() + s.getMinutes() / 60) - H0) * ROW;
                  const h = Math.max(26, ((e - s) / 3600000) * ROW - 4);
                  const k = APPT_KIND[a.kind] || APPT_KIND.diagnostic;
                  return (
                    <motion.button key={a.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.02 * i }}
                      onClick={() => a.lead_id && nav(`/admin/leads/${a.lead_id}`)}
                      className={`absolute overflow-hidden rounded-lg px-2 py-1.5 text-left ring-1 transition hover:z-10 hover:shadow-lg ${k.cls} ${a.done ? "opacity-60" : ""}`}
                      style={{ top: top + 2, height: h, left: `calc(${(lane / n) * 100}% + 3px)`, width: `calc(${100 / n}% - 6px)` }}>
                      <div className="text-[11px] font-bold tabular-nums">{hm(a.start)}</div>
                      <div className="truncate text-[12px] font-semibold leading-tight">{a.title.split(" – ")[1] || a.title}</div>
                      {h > 60 && <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] opacity-75"><MapPin size={10} />{a.location}</div>}
                    </motion.button>
                  );
                })}
                {sameDay(d, today) && nowTop > 0 && nowTop < (H1 - H0) * ROW && (
                  <div className="pointer-events-none absolute left-0 right-0 z-20 flex items-center" style={{ top: nowTop }}><span className="-ml-1 h-2.5 w-2.5 rounded-full bg-rose-500" /><span className="h-[2px] flex-1 bg-rose-500" /></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <NewAppt open={open} presetLead={params.get("lead")} presetDate={presetDate}
        onClose={() => { setOpen(false); setParams({}); }}
        onCreated={(a) => { setOpen(false); setParams({}); const s = new Date(a.start); setWeek(startOfWeek(s)); setItems((x) => [...x.filter((y) => y.id !== a.id), a]); }} />
    </div>
  );
}
