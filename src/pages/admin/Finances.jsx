import { useState } from "react";
import { Link } from "react-router-dom";
import { Bar, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Plus } from "lucide-react";
import { bo } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { EXPENSE_CAT, day, eur, eur2 } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Btn, CHART, ChartTip, Field, Loading, Modal, PALETTE, PageHead, Panel, SiteBadge, inputCls } from "../../components/admin/kit";
import { useSiteFilter } from "../../context/SiteFilterContext";

const axis = { tickLine: false, axisLine: false, tick: { fontSize: 12, fill: "#0F172980" } };

export default function Finances() {
  const { site, params, sites } = useSiteFilter();
  const { data: d, loading, error, reload } = useFetch(() => bo.finances(params), [site]);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ label: "", category: "pieces", amount: "" });
  const [err, setErr] = useState(null);
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const first = d.months.findIndex((m) => m.revenue > 0 && m.margin >= 0);
  const months = d.months.slice(Math.max(0, first));
  const catTotal = d.expenses_by_category.reduce((a, c) => a + c.value, 0);
  const marginRate = d.kpis.paid ? Math.round((d.kpis.margin / d.kpis.paid) * 100) : 0;
  const k = [
    ["Encaissé", d.kpis.paid, "factures payées", "text-ink"],
    ["Facturé", d.kpis.invoiced, "total des factures émises", "text-ink"],
    ["À encaisser", d.kpis.outstanding, `${d.unpaid.length} factures en attente`, "text-amber-600"],
    ["Dépenses", d.kpis.expenses, "pièces, salaires, loyer…", "text-ink"],
    ["Marge", d.kpis.margin, `${marginRate} % de l'encaissé`, "text-emerald-600"],
  ];
  const add = async (e) => {
    e.preventDefault(); setErr(null);
    try { await bo.addExpense({ ...f, amount: +f.amount, site: f.site ?? site ?? "" }); setOpen(false); setF({ label: "", category: "pieces", amount: "" }); reload(); } catch (x) { setErr(x); }
  };

  return (
    <div className="space-y-6">
      <PageHead title="Finances" sub={site ? "Chiffre d'affaires, factures et dépenses de ce site (+ les dépenses communes, comme le loyer)." : "Chiffre d'affaires, dépenses et trésorerie de tous les sites."}>
        <Btn onClick={() => setOpen(true)}><Plus size={16} /> Ajouter une dépense</Btn>
      </PageHead>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {k.map(([label, v, hint, cls]) => (
          <div key={label} className="rounded-2xl bg-white p-5 shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06]">
            <p className="text-[13px] font-semibold text-ink/55">{label}</p>
            <p className={`mt-1.5 text-[24px] font-extrabold tabular-nums tracking-[-0.03em] ${cls}`}>{eur(v)}</p>
            <p className="text-[12px] text-ink/45">{hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <Panel title="Chiffre d'affaires et dépenses par mois">
          <div className="h-[290px]">
            <ResponsiveContainer>
              <ComposedChart data={months} margin={{ left: -6, right: 8, top: 10 }}>
                <CartesianGrid stroke="#0F172910" vertical={false} />
                <XAxis dataKey="label" {...axis} />
                <YAxis {...axis} tickFormatter={(v) => `${Math.round(v / 1000)}k`} width={44} />
                <Tooltip content={<ChartTip fmt={eur} />} cursor={{ fill: "#0F172906" }} />
                <Bar dataKey="revenue" name="Encaissé" fill={CHART.blue} radius={[6, 6, 0, 0]} barSize={22} />
                <Bar dataKey="expenses" name="Dépenses" fill="#CBD5E1" radius={[6, 6, 0, 0]} barSize={22} />
                <Line dataKey="margin" name="Marge" type="monotone" stroke={CHART.green} strokeWidth={2.5} dot={{ r: 3, fill: CHART.green }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex gap-4 text-[12px] text-ink/60">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: CHART.blue }} />Encaissé</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />Dépenses</span>
            <span className="flex items-center gap-1.5"><span className="h-[3px] w-3 rounded" style={{ background: CHART.green }} />Marge</span>
          </div>
        </Panel>
        <Panel title="Répartition des dépenses">
          <div className="flex items-center gap-4">
            <div className="h-[170px] w-[170px] shrink-0">
              <ResponsiveContainer><PieChart><Pie data={d.expenses_by_category} dataKey="value" nameKey="label" innerRadius={52} outerRadius={80} paddingAngle={2} stroke="none">{d.expenses_by_category.map((c, i) => <Cell key={c.label} fill={PALETTE[i % PALETTE.length]} />)}</Pie><Tooltip content={<ChartTip fmt={eur} />} /></PieChart></ResponsiveContainer>
            </div>
            <ul className="min-w-0 flex-1 space-y-2.5">
              {d.expenses_by_category.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2 text-[13px]"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} /><span className="truncate text-ink/70">{EXPENSE_CAT[c.label] || c.label}</span><span className="ml-auto whitespace-nowrap font-bold tabular-nums">{Math.round((c.value / catTotal) * 100)} %</span></li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Factures à encaisser" action={<span className="text-[13px] font-semibold text-amber-600">{eur(d.kpis.outstanding)}</span>} pad={false}>
          <table className="w-full text-[14px]">
            <tbody>
              {d.unpaid.slice(0, 8).map((u) => {
                const late = (Date.now() - new Date(u.issued_at)) / 86400000 > 30;
                return (
                  <tr key={u.id} className="border-t border-ink/[.045] first:border-0">
                    <td className="px-5 py-3"><Link to={`/admin/documents/${u.id}`} className="font-mono text-[13px] font-semibold hover:text-brand-600">{u.number}</Link><div className="text-[12px] text-ink/50">{u.client_name}</div></td>
                    <td className="px-5 py-3 text-ink/60">{day(u.issued_at)}{late && <span className="ml-2 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-600">En retard</span>}</td>
                    <td className="px-5 py-3 text-right font-bold tabular-nums">{eur2(u.total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
        <Panel title="Dernières dépenses" pad={false}>
          <table className="w-full text-[14px]">
            <tbody>
              {d.expenses.slice(0, 8).map((x) => (
                <tr key={x.id} className="border-t border-ink/[.045] first:border-0">
                  <td className="px-5 py-3"><div className="font-semibold">{x.label}</div><div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink/50">{EXPENSE_CAT[x.category] || x.category}{x.site ? <SiteBadge site={x.site} /> : <span className="rounded-full bg-ink/[.06] px-2 py-0.5 text-[11px] font-semibold text-ink/60">Commun</span>}</div></td>
                  <td className="px-5 py-3 text-ink/60">{day(x.date)}</td>
                  <td className="px-5 py-3 text-right font-bold tabular-nums">− {eur2(x.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Nouvelle dépense">
        <form onSubmit={add} className="space-y-4">
          <Field label="Libellé"><input required className={inputCls} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} placeholder="Ex. : Lot de 10 modules NiMH" /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Catégorie"><select className={inputCls} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{Object.entries(EXPENSE_CAT).map(([k2, v]) => <option key={k2} value={k2}>{v}</option>)}</select></Field>
            <Field label="Montant (€)"><input required type="number" min="0.01" step="0.01" className={inputCls} value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></Field>
          </div>
          {sites.length > 1 && (
            <Field label="Concerne">
              <select className={inputCls} value={f.site ?? site ?? ""} onChange={(e) => setF({ ...f, site: e.target.value })}>
                <option value="">Tous les sites (dépense commune : loyer, salaires…)</option>
                {sites.map((s) => <option key={s.slug} value={s.slug}>{s.name} uniquement</option>)}
              </select>
            </Field>
          )}
          <ErrorBox error={err} />
          <div className="flex justify-end gap-2"><Btn type="button" variant="ghost" onClick={() => setOpen(false)}>Annuler</Btn><Btn>Enregistrer</Btn></div>
        </form>
      </Modal>
    </div>
  );
}
