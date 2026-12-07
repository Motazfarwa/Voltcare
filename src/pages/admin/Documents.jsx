import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus2, FileText, Receipt, Search } from "lucide-react";
import { bo } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { DOC_STATUS, day, eur, eur2 } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Avatar, Btn, Empty, Loading, PageHead, Panel, Pill, SiteBadge, Tabs, inputCls } from "../../components/admin/kit";
import { useSiteFilter } from "../../context/SiteFilterContext";

export default function Documents() {
  const [kind, setKind] = useState("devis");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const { site, params } = useSiteFilter();
  const { data, loading, error } = useFetch(() => bo.documents(params), [site]);
  const all = data || [];
  const ofKind = all.filter((d) => d.kind === kind);
  const rows = useMemo(() => ofKind.filter((d) => (!status || d.status === status) &&
    (!q || `${d.number} ${d.client_name} ${d.vehicle}`.toLowerCase().includes(q.toLowerCase()))), [ofKind, status, q]);
  const sum = (arr) => arr.reduce((a, d) => a + d.total, 0);
  const stats = kind === "devis"
    ? [["En attente de réponse", ofKind.filter((d) => d.status === "envoye")], ["Acceptés", ofKind.filter((d) => d.status === "accepte")], ["Refusés", ofKind.filter((d) => d.status === "refuse")], ["Brouillons", ofKind.filter((d) => d.status === "brouillon")]]
    : [["À encaisser", ofKind.filter((d) => d.status !== "payee")], ["Payées", ofKind.filter((d) => d.status === "payee")], ["Ce mois-ci", ofKind.filter((d) => new Date(d.issued_at).getMonth() === new Date().getMonth() && new Date(d.issued_at).getFullYear() === new Date().getFullYear())]];
  const statuses = kind === "devis" ? ["brouillon", "envoye", "accepte", "refuse"] : ["brouillon", "envoye", "payee"];

  return (
    <div>
      <PageHead title="Devis & factures" sub="Créez, envoyez et suivez vos devis jusqu'au paiement.">
        <Btn variant="ghost" onClick={() => nav("/admin/documents/nouveau?kind=facture")}><Receipt size={16} /> Nouvelle facture</Btn>
        <Btn onClick={() => nav("/admin/documents/nouveau?kind=devis")}><FilePlus2 size={16} /> Nouveau devis</Btn>
      </PageHead>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tabs value={kind} onChange={(k) => { setKind(k); setStatus(""); }} tabs={[["devis", "Devis", all.filter((d) => d.kind === "devis").length], ["facture", "Factures", all.filter((d) => d.kind === "facture").length]]} />
      </div>

      <div className={`mb-6 grid gap-4 sm:grid-cols-2 ${stats.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>
        {stats.map(([label, arr], i) => (
          <div key={label} className="rounded-2xl bg-white p-5 shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06]">
            <p className="text-[13px] font-semibold text-ink/55">{label}</p>
            <p className={`mt-1.5 text-[24px] font-extrabold tabular-nums tracking-[-0.03em] ${i === 0 ? "text-brand-700" : ""}`}>{eur(sum(arr))}</p>
            <p className="text-[12px] text-ink/45">{arr.length} document{arr.length > 1 ? "s" : ""}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button onClick={() => setStatus("")} className={`rounded-full px-3 py-1.5 text-[13px] font-semibold ${!status ? "bg-ink text-white" : "bg-white text-ink/60 ring-1 ring-ink/10"}`}>Tous</button>
        {statuses.map((s) => <button key={s} onClick={() => setStatus(s)} className={`rounded-full px-3 py-1.5 text-[13px] font-semibold ${status === s ? "bg-ink text-white" : "bg-white text-ink/60 ring-1 ring-ink/10 hover:text-ink"}`}>{DOC_STATUS[s].label}</button>)}
        <div className="relative ml-auto"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="N°, client, véhicule…" className={`${inputCls} w-64 py-2 pl-9`} /></div>
      </div>

      <ErrorBox error={error} />
      {loading ? <Loading /> : (
        <Panel pad={false}>
          {rows.length === 0 ? <Empty icon={FileText} title="Aucun document">Créez votre premier {kind === "devis" ? "devis" : "facture"}.</Empty> : (
            <div className="overflow-x-auto">
              <table className="w-full text-[14px]">
                <thead><tr className="border-b border-ink/[.06] text-left text-[12px] font-semibold text-ink/45">
                  {["Numéro", "Client", "Véhicule", "Date", kind === "devis" ? "Validité" : "Échéance", "Montant TTC", "Statut"].map((h) => <th key={h} className={`px-5 py-3 ${h === "Montant TTC" ? "text-right" : ""}`}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {rows.slice(0, 100).map((d) => (
                    <tr key={d.id} onClick={() => nav(`/admin/documents/${d.id}`)} className="cursor-pointer border-t border-ink/[.045] transition hover:bg-brand-50/40">
                      <td className="whitespace-nowrap px-5 py-3 font-mono text-[13px] font-semibold">{d.number}</td>
                      <td className="px-5 py-3"><div className="flex items-center gap-2.5"><Avatar name={d.client_name || "?"} size={28} /><span className="truncate font-semibold">{d.client_name || "—"}</span>{!site && <SiteBadge site={d.site} />}</div></td>
                      <td className="max-w-[200px] truncate px-5 py-3 text-ink/65">{d.vehicle || "—"}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-ink/65">{day(d.issued_at)}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-ink/65">{d.valid_until ? day(d.valid_until) : "—"}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-bold tabular-nums">{eur2(d.total)}</td>
                      <td className="px-5 py-3"><Pill cls={DOC_STATUS[d.status]?.cls}>{DOC_STATUS[d.status]?.label || d.status}</Pill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}
