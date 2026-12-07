import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownRight, ArrowUpRight, BellRing, CalendarDays, CheckCircle2, ChevronRight, FileText, MapPin, PhoneCall, PhoneMissed, Sparkles } from "lucide-react";
import { bo } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { APPT_KIND, OUTCOME, eur, hm } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { CHART, ChartTip, Loading, PALETTE, Panel, Pill, Spark } from "../../components/admin/kit";
import { useSiteFilter } from "../../context/SiteFilterContext";
import { SiteBadge } from "../../components/admin/kit";

const fmtVal = (k) => (k.format === "eur" ? eur(k.value) : k.format === "pct" ? `${k.value.toLocaleString("fr-FR")} %` : k.value.toLocaleString("fr-FR"));

function Kpi({ k, i }) {
  const up = (k.delta ?? 0) >= 0;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}
      className={`relative overflow-hidden rounded-2xl p-5 ring-1 ${i === 0 ? "bg-gradient-to-br from-brand-600 to-[#1E3FD0] text-white ring-transparent shadow-[0_18px_40px_-18px_rgba(47,91,255,.8)]" : "bg-white ring-ink/[.06] shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)]"}`}>
      <p className={`text-[13px] font-semibold ${i === 0 ? "text-white/75" : "text-ink/55"}`}>{k.label}</p>
      <p className="mt-2 text-[28px] font-extrabold tabular-nums tracking-[-0.03em]">{fmtVal(k)}</p>
      {k.spark && <div className="absolute right-4 top-12"><Spark data={k.spark} color={i === 0 ? "#fff" : CHART.blue} w={76} h={30} /></div>}
      <div className="mt-2">
        {k.delta != null ? (
          <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-bold ${i === 0 ? "bg-white/15 text-white" : up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
            {up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{up ? "+" : ""}{Math.round(k.delta)} %
            <span className={`font-medium ${i === 0 ? "text-white/70" : "text-ink/45"}`}>vs mois préc.</span>
          </span>
        ) : <span className={`text-[12px] font-medium ${i === 0 ? "text-white/70" : "text-ink/45"}`}>{k.sub}</span>}
      </div>
    </motion.div>
  );
}

const TASK_ICON = { relance: FileText, rappel: PhoneMissed, facture: BellRing };

export default function Dashboard() {
  const { site, params } = useSiteFilter();
  const { data: d, loading, error } = useFetch(() => bo.overview(params), [site]);
  const nav = useNavigate();
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const hour = new Date().getHours();
  const hello = hour < 18 ? "Bonjour" : "Bonsoir";
  const today = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const totalSources = d.sources.reduce((a, s) => a + s.value, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[14px] font-medium capitalize text-ink/50">{today}</p>
          <h1 className="mt-1 text-[32px] font-extrabold tracking-[-0.04em]">{hello}, {d.manager} 👋</h1>
          <p className="mt-1 text-[15px] text-ink/55">{d.agenda.filter((a) => !a.done).length} rendez-vous restants aujourd'hui · {d.tasks.length} actions à traiter</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/analytique" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[14px] font-semibold ring-1 ring-ink/[.1] hover:bg-fog">Voir l'analytique</Link>
          <Link to="/admin/documents/nouveau?kind=devis" className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-ink/90"><FileText size={16} /> Créer un devis</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{d.kpis.map((k, i) => <Kpi key={k.key} k={k} i={i} />)}</div>

      {d.sites?.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-[13.5px] shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06]">
          <span className="mr-2 font-semibold text-ink/55">Nouveaux leads par site (30 j)</span>
          {d.sites.map((s) => <span key={s.site} className="flex items-center gap-1.5"><SiteBadge site={s.site} /><b className="tabular-nums">{s.value}</b></span>)}
          {site && <span className="ml-auto text-[12.5px] text-ink/45">Les chiffres ci-dessus concernent uniquement ce site.</span>}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.75fr_1fr]">
        <Panel title="Chiffre d'affaires encaissé" action={<span className="text-[13px] text-ink/45">12 dernières semaines</span>}>
          <div className="h-[260px]">
            <ResponsiveContainer>
              <BarChart data={d.revenue_weeks} margin={{ left: -8, right: 8, top: 10 }}>
                <defs><linearGradient id="rev" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4B73FF" /><stop offset="1" stopColor={CHART.blue} /></linearGradient></defs>
                <CartesianGrid stroke="#0F172910" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#0F172980" }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#0F172980" }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} width={44} />
                <Tooltip content={<ChartTip fmt={eur} />} cursor={{ fill: "#2F5BFF0D" }} />
                <Bar dataKey="value" name="Encaissé" fill="url(#rev)" radius={[7, 7, 2, 2]} barSize={26} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Sources des leads" action={<span className="text-[13px] text-ink/45">30 jours</span>}>
          <div className="flex items-center gap-4">
            <div className="relative h-[180px] w-[180px] shrink-0">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={d.sources} dataKey="value" nameKey="label" innerRadius={58} outerRadius={84} paddingAngle={2} stroke="none" animationDuration={1000}>
                    {d.sources.map((s, i) => <Cell key={s.label} fill={PALETTE[i % PALETTE.length]} />)}
                  </Pie>
                  <Tooltip content={<ChartTip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><div className="text-[26px] font-extrabold">{totalSources}</div><div className="text-[12px] text-ink/45">leads</div></div></div>
            </div>
            <ul className="min-w-0 flex-1 space-y-2.5">
              {d.sources.map((s, i) => (
                <li key={s.label} className="flex items-center gap-2 text-[13px]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
                  <span className="truncate text-ink/70">{s.label}</span>
                  <span className="ml-auto whitespace-nowrap font-bold tabular-nums">{Math.round((s.value / totalSources) * 100)} %</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Agenda du jour" action={<Link to="/admin/calendrier" className="text-[13px] font-semibold text-brand-600 hover:underline">Calendrier</Link>} pad={false}>
          <ul className="px-3 pb-3 pt-2">
            {d.agenda.length === 0 && <li className="p-4 text-[14px] text-ink/50">Aucun rendez-vous aujourd'hui.</li>}
            {d.agenda.map((a) => (
              <li key={a.id}>
                <button onClick={() => a.lead_id && nav(`/admin/leads/${a.lead_id}`)} className="flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-fog">
                  <div className="w-12 shrink-0 pt-0.5 text-[13px] font-bold tabular-nums">{hm(a.start)}</div>
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${APPT_KIND[a.kind]?.dot || "bg-slate-400"}`} />
                  <div className="min-w-0 flex-1">
                    <div className={`truncate text-[14px] font-semibold ${a.done ? "text-ink/40 line-through" : ""}`}>{a.title}</div>
                    <div className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-ink/50"><MapPin size={12} /> {a.location} · {a.notes}</div>
                  </div>
                  {a.done && <CheckCircle2 size={16} className="mt-0.5 text-emerald-500" />}
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Derniers appels analysés" action={<Link to="/admin/appels" className="text-[13px] font-semibold text-brand-600 hover:underline">Tout voir</Link>} pad={false}>
          <ul className="px-3 pb-3 pt-2">
            {d.recent_calls.map((c) => (
              <li key={c.id}>
                <button onClick={() => nav(`/admin/appels/${c.id}`)} className="flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-fog">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${c.status === "missed" ? "bg-rose-50 text-rose-500" : "bg-brand-50 text-brand-600"}`}>{c.status === "missed" ? <PhoneMissed size={16} /> : <PhoneCall size={16} />}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><span className="truncate text-[14px] font-semibold">{c.name}</span>{c.outcome && <Pill cls="bg-ink/[.05] text-ink/60">{OUTCOME[c.outcome] || c.outcome}</Pill>}</div>
                    <p className="mt-0.5 line-clamp-1 text-[12px] text-ink/50">{c.summary}</p>
                  </div>
                  {c.lead_score != null && <span className={`shrink-0 rounded-lg px-2 py-1 text-[12px] font-bold tabular-nums ${c.lead_score >= 70 ? "bg-emerald-50 text-emerald-700" : "bg-ink/[.05] text-ink/60"}`}>{c.lead_score}</span>}
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="À faire" action={<span className="flex items-center gap-1 text-[12px] font-semibold text-brand-600"><Sparkles size={13} /> Suggestions</span>} pad={false}>
          <ul className="px-3 pb-3 pt-2">
            {d.tasks.slice(0, 6).map((t, i) => {
              const Icon = TASK_ICON[t.kind] || CalendarDays;
              return (
                <li key={i}>
                  <button onClick={() => t.link && nav(t.link)} className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-fog">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${t.kind === "rappel" ? "bg-rose-50 text-rose-500" : t.kind === "facture" ? "bg-amber-50 text-amber-600" : "bg-sky-50 text-sky-600"}`}><Icon size={16} /></span>
                    <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-semibold">{t.title}</div><div className="truncate text-[12px] text-ink/50">{t.detail}</div></div>
                    <ChevronRight size={16} className="text-ink/25 transition group-hover:translate-x-0.5 group-hover:text-ink/60" />
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
