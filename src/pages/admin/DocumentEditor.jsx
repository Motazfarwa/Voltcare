import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, GripVertical, Plus, Search, Trash2, UserRound, X } from "lucide-react";
import { api, bo } from "../../lib/api";
import { eur2 } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Avatar, Btn, Field, Loading, Panel, Tabs, inputCls } from "../../components/admin/kit";

const PRESETS = [
  ["Diagnostic complet de la batterie haute tension", 0],
  ["Équilibrage des modules", 149],
  ["Remplacement d'un module testé et apparié", 89],
  ["Main d'œuvre : dépose et pose", 220],
  ["Batterie hybride reconditionnée – Prius III / Auris", 1290],
  ["Contrôle de sécurité et effacement des codes défaut", 60],
];
const blank = () => ({ key: Math.random().toString(36).slice(2), label: "", qty: 1, unit_price: 0, vat: 20 });

function ClientPicker({ value, onPick, onClear }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return; }
    const t = setTimeout(() => bo.leads({ q }).then((r) => setRes(r.slice(0, 6))).catch(() => {}), 160);
    return () => clearTimeout(t);
  }, [q]);
  if (value) return (
    <div className="flex items-center gap-3 rounded-xl bg-brand-50/60 p-3 ring-1 ring-brand-600/15">
      <Avatar name={value.name} size={40} />
      <div className="min-w-0 flex-1"><div className="font-semibold">{value.name}</div><div className="truncate text-[13px] text-ink/55">{[value.phone, value.email, value.city].filter(Boolean).join(" · ")}</div></div>
      <button type="button" onClick={onClear} className="rounded-lg p-1.5 text-ink/45 hover:bg-white hover:text-ink" aria-label="Changer de client"><X size={16} /></button>
    </div>
  );
  return (
    <div className="relative">
      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un client existant (nom, téléphone, email)…" className={`${inputCls} pl-10`} aria-label="Client existant" />
      <AnimatePresence>
        {res.length > 0 && (
          <motion.ul initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-0 right-0 top-12 z-30 rounded-2xl bg-white p-1.5 shadow-[0_24px_60px_-20px_rgba(15,23,41,.35)] ring-1 ring-ink/[.08]">
            {res.map((l) => (
              <li key={l.id}><button type="button" onClick={() => { onPick(l); setQ(""); setRes([]); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-fog">
                <Avatar name={l.name} size={30} /><span className="min-w-0"><span className="block truncate text-[14px] font-semibold">{l.name}</span><span className="block truncate text-[12px] text-ink/50">{l.vehicle || l.phone}</span></span>
              </button></li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DocumentEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [kind, setKind] = useState(params.get("kind") === "facture" ? "facture" : "devis");
  const [mode, setMode] = useState("existing");
  const [lead, setLead] = useState(null);
  const [client, setClient] = useState({ client_name: "", client_email: "", client_phone: "", client_address: "" });
  const [vehicle, setVehicle] = useState("");
  const [lines, setLines] = useState([blank()]);
  const [notes, setNotes] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(!!id || !!params.get("lead"));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  useEffect(() => { api.adminProducts().then(setProducts).catch(() => {}); }, []);
  useEffect(() => {
    if (id) {
      bo.document(id).then((d) => {
        setKind(d.kind); setVehicle(d.vehicle); setNotes(d.notes);
        setClient({ client_name: d.client_name, client_email: d.client_email, client_phone: d.client_phone, client_address: d.client_address });
        setLines(d.lines.map((l) => ({ ...blank(), ...l })));
        if (d.lead_id) bo.lead(d.lead_id).then((r) => setLead(r.lead)).catch(() => {});
      }).catch(setErr).finally(() => setLoading(false));
    } else if (params.get("lead")) {
      bo.lead(params.get("lead")).then((r) => { pick(r.lead); }).catch(setErr).finally(() => setLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const pick = (l) => {
    setLead(l);
    setClient({ client_name: l.name, client_email: l.email, client_phone: l.phone, client_address: l.city });
    if (l.vehicle) setVehicle(l.vehicle.split(" · ~")[0]);
  };
  const totals = useMemo(() => {
    const sub = lines.reduce((a, l) => a + (+l.qty || 0) * (+l.unit_price || 0), 0);
    const vat = lines.reduce((a, l) => a + (+l.qty || 0) * (+l.unit_price || 0) * ((+l.vat || 0) / 100), 0);
    return { sub, vat, total: sub + vat };
  }, [lines]);
  const upd = (key, k, v) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, [k]: v } : l)));
  const addLine = (label = "", price = 0) => setLines((ls) => {
    const empty = ls.findIndex((l) => !l.label && !+l.unit_price);
    const nl = { ...blank(), label, unit_price: price };
    if (empty >= 0 && label) { const c = [...ls]; c[empty] = nl; return c; }
    return [...ls, nl];
  });

  const save = async () => {
    setBusy(true); setErr(null);
    const body = { kind, lead_id: mode === "existing" ? lead?.id ?? null : null, ...client, vehicle, notes,
      lines: lines.filter((l) => l.label.trim()).map(({ label, qty, unit_price, vat }) => ({ label, qty: +qty || 0, unit_price: +unit_price || 0, vat: +vat || 0 })) };
    try {
      if (!body.lines.length) throw new Error("Ajoutez au moins une ligne de facturation.");
      if (!body.client_name) throw new Error("Choisissez un client ou saisissez son nom.");
      const d = id ? await bo.updateDocument(id, body) : await bo.createDocument(body);
      nav(`/admin/documents/${d.id}`);
    } catch (e) { setErr(e); setBusy(false); }
  };

  if (loading) return <Loading />;
  const label = kind === "devis" ? "devis" : "facture";

  return (
    <div>
      <Link to="/admin/documents" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink/50 hover:text-ink"><ArrowLeft size={16} /> Devis & factures</Link>
      <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em]">{id ? `Modifier le ${label}` : kind === "devis" ? "Nouveau devis" : "Nouvelle facture"}</h1>
        {!id && <Tabs value={kind} onChange={setKind} tabs={[["devis", "Devis"], ["facture", "Facture"]]} />}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="Client" action={!id && <Tabs value={mode} onChange={(m) => { setMode(m); if (m === "new") setLead(null); }} tabs={[["existing", "Client existant"], ["new", "Nouveau client"]]} />}>
            {mode === "existing" ? (
              <ClientPicker value={lead} onPick={pick} onClear={() => setLead(null)} />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nom complet"><input className={inputCls} value={client.client_name} onChange={(e) => setClient({ ...client, client_name: e.target.value })} /></Field>
                <Field label="Téléphone"><input className={inputCls} value={client.client_phone} onChange={(e) => setClient({ ...client, client_phone: e.target.value })} /></Field>
                <Field label="Email"><input type="email" className={inputCls} value={client.client_email} onChange={(e) => setClient({ ...client, client_email: e.target.value })} /></Field>
                <Field label="Adresse / ville"><input className={inputCls} value={client.client_address} onChange={(e) => setClient({ ...client, client_address: e.target.value })} /></Field>
              </div>
            )}
            <Field label="Véhicule" className="mt-4"><input className={inputCls} placeholder="Toyota Prius III · 2014" value={vehicle} onChange={(e) => setVehicle(e.target.value)} /></Field>
          </Panel>

          <Panel title="Lignes de facturation" pad={false}>
            <div className="px-5 pb-2 pt-4">
              <div className="hidden grid-cols-[18px_1fr_70px_110px_80px_110px_32px] gap-2 px-1 pb-2 text-[12px] font-semibold text-ink/45 md:grid">
                <span /><span>Désignation</span><span className="text-right">Qté</span><span className="text-right">Prix unit. HT</span><span className="text-right">TVA %</span><span className="text-right">Total HT</span><span />
              </div>
              <AnimatePresence initial={false}>
                {lines.map((l) => (
                  <motion.div key={l.key} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-[1fr_70px_110px] items-center gap-2 border-t border-ink/[.05] py-2 md:grid-cols-[18px_1fr_70px_110px_80px_110px_32px]">
                    <GripVertical size={15} className="hidden text-ink/20 md:block" />
                    <input aria-label="Désignation" className={`${inputCls} col-span-3 md:col-span-1`} placeholder="Désignation" value={l.label} onChange={(e) => upd(l.key, "label", e.target.value)} />
                    <input aria-label="Quantité" type="number" min="0" step="1" className={`${inputCls} text-right`} value={l.qty} onChange={(e) => upd(l.key, "qty", e.target.value)} />
                    <input aria-label="Prix unitaire" type="number" min="0" step="0.01" className={`${inputCls} text-right`} value={l.unit_price} onChange={(e) => upd(l.key, "unit_price", e.target.value)} />
                    <select aria-label="TVA" className={`${inputCls} text-right`} value={l.vat} onChange={(e) => upd(l.key, "vat", e.target.value)}><option value="20">20</option><option value="10">10</option><option value="5.5">5,5</option><option value="0">0</option></select>
                    <div className="hidden text-right font-semibold tabular-nums md:block">{eur2((+l.qty || 0) * (+l.unit_price || 0))}</div>
                    <button type="button" aria-label="Supprimer la ligne" onClick={() => setLines((ls) => (ls.length > 1 ? ls.filter((x) => x.key !== l.key) : [blank()]))} className="hidden rounded-lg p-1.5 text-ink/35 hover:bg-rose-50 hover:text-rose-500 md:block"><Trash2 size={15} /></button>
                  </motion.div>
                ))}
              </AnimatePresence>
              <button type="button" onClick={() => addLine()} className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[14px] font-semibold text-brand-600 hover:bg-brand-50"><Plus size={16} /> Ajouter une ligne</button>
            </div>
            <div className="border-t border-ink/[.06] bg-ink/[.015] px-5 py-4">
              <p className="mb-2 text-[12px] font-semibold text-ink/45">Ajout rapide</p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map(([lab, p]) => <button type="button" key={lab} onClick={() => addLine(lab, p)} className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium ring-1 ring-ink/10 transition hover:-translate-y-0.5 hover:ring-brand-600/40">{lab.split(" –")[0]} <span className="text-ink/45">{p ? eur2(p) : "offert"}</span></button>)}
                {products.filter((p) => p.category?.startsWith("hv") || p.category === "battery_12v").slice(0, 2).map((p) => <button type="button" key={p.id} onClick={() => addLine(p.name, +(p.price / 1.2).toFixed(2))} className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium ring-1 ring-ink/10 transition hover:-translate-y-0.5 hover:ring-brand-600/40">{p.name} <span className="text-ink/45">{eur2(p.price / 1.2)} HT</span></button>)}
              </div>
            </div>
          </Panel>

          <Panel title="Note au client">
            <textarea rows={3} className={inputCls} placeholder={kind === "devis" ? "Ex. : Garantie 24 mois pièces et main d'œuvre. Délai d'intervention : 48 h." : "Ex. : Merci pour votre confiance."} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Panel>
        </div>

        <div className="xl:sticky xl:top-24">
          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_18px_40px_-24px_rgba(15,23,41,.35)] ring-1 ring-ink/[.06]">
            <div className="bg-gradient-to-br from-ink to-[#1F2A44] p-5 text-white">
              <p className="text-[13px] font-semibold text-white/60">Total {label} TTC</p>
              <motion.p key={totals.total.toFixed(2)} initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-[34px] font-extrabold tabular-nums tracking-[-0.03em]">{eur2(totals.total)}</motion.p>
            </div>
            <dl className="space-y-2.5 p-5 text-[14px]">
              <div className="flex justify-between"><dt className="text-ink/55">Sous-total HT</dt><dd className="font-semibold tabular-nums">{eur2(totals.sub)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/55">TVA</dt><dd className="font-semibold tabular-nums">{eur2(totals.vat)}</dd></div>
              <div className="flex justify-between border-t border-ink/[.06] pt-2.5"><dt className="font-semibold">Total TTC</dt><dd className="font-extrabold tabular-nums">{eur2(totals.total)}</dd></div>
              {(lead || client.client_name) && <div className="flex items-center gap-2 border-t border-ink/[.06] pt-3 text-ink/60"><UserRound size={15} /> {lead?.name || client.client_name}</div>}
            </dl>
            <div className="space-y-2 p-5 pt-0">
              <ErrorBox error={err} />
              <Btn className="w-full py-3" onClick={save} disabled={busy}>{busy ? "Enregistrement…" : id ? "Enregistrer les modifications" : `Enregistrer le ${label}`}</Btn>
              <p className="text-center text-[12px] text-ink/45">Vous pourrez le prévisualiser et l'envoyer ensuite.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
