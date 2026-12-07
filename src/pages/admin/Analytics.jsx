import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { motion } from "framer-motion";
import { bo } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { eur } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { CHART, ChartTip, Loading, PALETTE, PageHead, Panel } from "../../components/admin/kit";
import { useSiteFilter } from "../../context/SiteFilterContext";

const axis = { tickLine: false, axisLine: false, tick: { fontSize: 12, fill: "#0F172980" } };

function Stat({ label, value, hint, color }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06]">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-ink/55"><span className="h-2 w-2 rounded-full" style={{ background: color }} />{label}</div>
      <div className="mt-2 text-[26px] font-extrabold tabular-nums tracking-[-0.03em]">{value}</div>
      <div className="text-[12px] text-ink/45">{hint}</div>
    </div>
  );
}

export default function Analytics() {
  const { site, params } = useSiteFilter();
  const { data: d, loading, error } = useFetch(() => bo.analytics(params), [site]);
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const top = d.funnel[0].value || 1;
  const answerRate = d.calls.total ? Math.round((d.calls.answered / d.calls.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHead title="Analytique" sub="Performance commerciale et qualité de service sur les 30 derniers jours" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Valeur des devis émis" value={eur(d.quotes_value)} hint={`${d.funnel[2].value} devis envoyés`} color={CHART.blue} />
        <Stat label="Taux de décroché" value={`${answerRate} %`} hint={`${d.calls.answered} répondus · ${d.calls.missed} manqués`} color={CHART.green} />
        <Stat label="Note moyenne des conseillers" value={d.calls.avg_employee != null ? `${d.calls.avg_employee}/100` : "—"} hint="évaluée par l'IA après chaque appel" color={CHART.amber} />
        <Stat label="Score moyen des leads" value={`${d.calls.avg_lead}/100`} hint="probabilité d'achat estimée" color={CHART.sky} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Nouveaux leads par jour">
          <div className="h-[260px]">
            <ResponsiveContainer>
              <AreaChart data={d.series} margin={{ left: -20, right: 8, top: 10 }}>
                <defs><linearGradient id="ld" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={CHART.blue} stopOpacity=".25" /><stop offset="1" stopColor={CHART.blue} stopOpacity="0" /></linearGradient></defs>
                <CartesianGrid stroke="#0F172910" vertical={false} />
                <XAxis dataKey="date" {...axis} interval={4} />
                <YAxis {...axis} allowDecimals={false} />
                <Tooltip content={<ChartTip />} />
                <Area type="monotone" dataKey="leads" name="Leads" stroke={CHART.blue} strokeWidth={2.5} fill="url(#ld)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Entonnoir de conversion">
          <div className="space-y-3.5 pt-1">
            {d.funnel.map((f, i) => (
              <div key={f.label}>
                <div className="mb-1.5 flex justify-between text-[13px]"><span className="font-semibold text-ink/75">{f.label}</span><span className="font-bold tabular-nums">{f.value}<span className="ml-1.5 font-medium text-ink/40">{Math.round((f.value / top) * 100)} %</span></span></div>
                <div className="h-3 overflow-hidden rounded-full bg-ink/[.05]">
                  <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${CHART.blue}, ${i > 2 ? CHART.green : CHART.sky})` }}
                    initial={{ width: 0 }} animate={{ width: `${Math.max(3, (f.value / top) * 100)}%` }} transition={{ duration: 0.9, delay: i * 0.1, ease: [0.2, 0.8, 0.2, 1] }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Appels par jour" className="xl:col-span-2">
          <div className="h-[240px]">
            <ResponsiveContainer>
              <BarChart data={d.series} margin={{ left: -20, right: 8, top: 10 }}>
                <CartesianGrid stroke="#0F172910" vertical={false} />
                <XAxis dataKey="date" {...axis} interval={4} />
                <YAxis {...axis} allowDecimals={false} />
                <Tooltip content={<ChartTip />} cursor={{ fill: "#0F172908" }} />
                <Bar dataKey="repondus" name="Répondus" stackId="a" fill={CHART.blue} radius={[0, 0, 0, 0]} />
                <Bar dataKey="manques" name="Manqués" stackId="a" fill={CHART.rose} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex gap-4 text-[12px] text-ink/60"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: CHART.blue }} />Répondus</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: CHART.rose }} />Manqués</span></div>
        </Panel>
        <Panel title="Véhicules les plus demandés">
          <ul className="space-y-3">
            {d.top_vehicles.map((v, i) => (
              <li key={v.label} className="flex items-center gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ink/[.04] text-[12px] font-bold text-ink/55">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{v.label}</span>
                <span className="text-[13px] font-bold tabular-nums">{v.value}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Leads par source">
        <div className="h-[220px]">
          <ResponsiveContainer>
            <BarChart data={d.sources} layout="vertical" margin={{ left: 30, right: 20 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="label" {...axis} width={130} />
              <Tooltip content={<ChartTip />} cursor={{ fill: "#0F172906" }} />
              <Bar dataKey="value" name="Leads" radius={[0, 6, 6, 0]} barSize={18}>
                {d.sources.map((s, i) => <Cell key={s.label} fill={PALETTE[i % PALETTE.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  );
}
