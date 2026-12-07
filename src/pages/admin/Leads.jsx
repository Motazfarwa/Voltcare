import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Download, Plus, Search, Users } from "lucide-react";
import { bo } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { LEAD_SOURCE, LEAD_STATUS, ago, eur } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Avatar, Btn, Empty, Field, Loading, Modal, PageHead, Panel, Pill, SiteBadge, Tabs, inputCls } from "../../components/admin/kit";
import { useSiteFilter } from "../../context/SiteFilterContext";

export function NewLeadModal({ open, onClose, onCreated }) {
  const { site, sites } = useSiteFilter();
  const [f, setF] = useState(() => ({ name: "", phone: "", email: "", city: "", vehicle: "", source: "appel", site: site || "" }));
  const [err, setErr] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr(null);
    try { const l = await bo.createLead(f); onCreated(l); } catch (x) { setErr(x); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Nouveau lead">
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom complet" className="sm:col-span-2"><input required className={inputCls} value={f.name} onChange={set("name")} /></Field>
        <Field label="Téléphone"><input className={inputCls} value={f.phone} onChange={set("phone")} /></Field>
        <Field label="Email"><input type="email" className={inputCls} value={f.email} onChange={set("email")} /></Field>
        <Field label="Ville"><input className={inputCls} value={f.city} onChange={set("city")} /></Field>
        <Field label="Source"><select className={inputCls} value={f.source} onChange={set("source")}>{Object.entries(LEAD_SOURCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Véhicule" className="sm:col-span-2"><input className={inputCls} placeholder="Toyota Prius III · 2014" value={f.vehicle} onChange={set("vehicle")} /></Field>
        {sites.length > 1 && (
          <Field label="Site du client" className="sm:col-span-2">
            <select required className={inputCls} value={f.site} onChange={set("site")}>
              <option value="" disabled>Choisir le site</option>
              {sites.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
          </Field>
        )}
        <div className="sm:col-span-2"><ErrorBox error={err} /></div>
        <div className="flex justify-end gap-2 sm:col-span-2"><Btn type="button" variant="ghost" onClick={onClose}>Annuler</Btn><Btn>Créer le lead</Btn></div>
      </form>
    </Modal>
  );
}

export default function Leads() {
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const { site, params: siteParams } = useSiteFilter();
  const { data, loading, error, setData } = useFetch(() => bo.leads(siteParams), [site]);
  const [newOpen, setNewOpen] = useState(params.get("new") === "1");
  useEffect(() => { if (params.get("new") === "1") setNewOpen(true); }, [params]);

  const counts = useMemo(() => {
    const c = { "": data?.length || 0 };
    (data || []).forEach((l) => { c[l.status] = (c[l.status] || 0) + 1; });
    return c;
  }, [data]);
  const rows = useMemo(() => (data || []).filter((l) =>
    (!status || l.status === status) && (!source || l.source === source) &&
    (!q || `${l.name} ${l.phone} ${l.email} ${l.vehicle} ${l.city}`.toLowerCase().includes(q.toLowerCase()))), [data, status, source, q]);

  const exportCsv = () => {
    const head = ["Nom", "Téléphone", "Email", "Ville", "Véhicule", "Source", "Statut", "Valeur"];
    const lines = rows.map((l) => [l.name, l.phone, l.email, l.city, l.vehicle, LEAD_SOURCE[l.source] || l.source, LEAD_STATUS[l.status]?.label, l.value_estimate].map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";"));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + [head.join(";"), ...lines].join("\n")], { type: "text/csv" }));
    a.download = "leads-voltcare.csv"; a.click();
  };

  return (
    <div>
      <PageHead title="Leads" sub="Chaque demande (appel, site, formulaire, boutique) crée ou enrichit automatiquement une fiche client.">
        <Btn variant="ghost" onClick={exportCsv}><Download size={16} /> Exporter</Btn>
        <Btn onClick={() => setNewOpen(true)}><Plus size={16} /> Nouveau lead</Btn>
      </PageHead>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Tabs value={status} onChange={setStatus} tabs={[["", "Tous", counts[""]], ...Object.entries(LEAD_STATUS).map(([k, v]) => [k, v.label, counts[k] || 0])]} />
        <div className="ml-auto flex flex-wrap gap-2">
          <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer…" className={`${inputCls} w-56 py-2 pl-9`} /></div>
          <select value={source} onChange={(e) => setSource(e.target.value)} className={`${inputCls} w-auto py-2`}><option value="">Toutes les sources</option>{Object.entries(LEAD_SOURCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
      </div>

      <ErrorBox error={error} />
      {loading ? <Loading /> : (
        <Panel pad={false}>
          {rows.length === 0 ? <Empty icon={Users} title="Aucun lead ne correspond">Modifiez les filtres ou créez un lead.</Empty> : (
            <div className="overflow-x-auto">
              <table className="w-full text-[14px]">
                <thead><tr className="border-b border-ink/[.06] text-left text-[12px] font-semibold text-ink/45">
                  {["Client", "Site", "Véhicule", "Source", "Statut", "Valeur estimée", "Dernière activité"].map((h) => <th key={h} className="px-5 py-3">{h}</th>)}
                </tr></thead>
                <tbody>
                  {rows.slice(0, 120).map((l) => (
                    <tr key={l.id} onClick={() => nav(`/admin/leads/${l.id}`)} className="cursor-pointer border-t border-ink/[.045] transition hover:bg-brand-50/40">
                      <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={l.name} size={34} /><div className="min-w-0"><div className="truncate font-semibold">{l.name}</div><div className="truncate text-[12px] text-ink/50">{l.phone || l.email}{l.city && ` · ${l.city}`}</div></div></div></td>
                      <td className="px-5 py-3"><SiteBadge site={l.site} /></td>
                      <td className="max-w-[220px] truncate px-5 py-3 text-ink/70">{l.vehicle || "—"}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-ink/70">{LEAD_SOURCE[l.source] || l.source}</td>
                      <td className="px-5 py-3"><Pill cls={LEAD_STATUS[l.status]?.cls}>{LEAD_STATUS[l.status]?.label || l.status}</Pill></td>
                      <td className="whitespace-nowrap px-5 py-3 font-semibold tabular-nums">{l.value_estimate ? eur(l.value_estimate) : <span className="font-normal text-ink/35">—</span>}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-ink/55">{ago(l.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-ink/[.05] px-5 py-3 text-[13px] text-ink/45">{rows.length} leads{rows.length > 120 && " · 120 affichés"}</div>
            </div>
          )}
        </Panel>
      )}
      <NewLeadModal open={newOpen} onClose={() => { setNewOpen(false); setParams({}); }} onCreated={(l) => { setData([l, ...(data || [])]); setNewOpen(false); nav(`/admin/leads/${l.id}`); }} />
    </div>
  );
}
