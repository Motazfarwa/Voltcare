import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Inbox, PenSquare, Reply, Search, Send, UserRound } from "lucide-react";
import { bo } from "../../lib/api";
import { ago, date } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Avatar, Btn, Empty, Field, Modal, PageHead, inputCls } from "../../components/admin/kit";

const nameOf = (addr = "") => (addr.match(/^(.*?)\s*</)?.[1] || addr).replace(/"/g, "");

export function Compose({ open, onClose, preset, onSent }) {
  const [f, setF] = useState({ to: "", subject: "", body: "" });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setF({ to: preset?.to || "", subject: preset?.subject || "", body: preset?.body || "" }); setErr(null); } }, [open, preset]);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { const m = await bo.sendMail({ ...f, lead_id: preset?.lead ? +preset.lead : null }); onSent(m); } catch (x) { setErr(x); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Nouveau message" width={620}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="À"><input required type="email" className={inputCls} value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></Field>
        <Field label="Objet"><input required className={inputCls} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></Field>
        <Field label="Message"><textarea required rows={9} className={inputCls} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
        <ErrorBox error={err} />
        <div className="flex justify-end gap-2"><Btn type="button" variant="ghost" onClick={onClose}>Annuler</Btn><Btn disabled={busy}><Send size={16} /> {busy ? "Envoi…" : "Envoyer"}</Btn></div>
      </form>
    </Modal>
  );
}

export default function Mail() {
  const [params, setParams] = useSearchParams();
  const [folder, setFolder] = useState("in");
  const [list, setList] = useState(null);
  const [sel, setSel] = useState(null);
  const [q, setQ] = useState("");
  const [err, setErr] = useState(null);
  const [compose, setCompose] = useState(null);
  const [counts, setCounts] = useState({ in: 0 });

  useEffect(() => { setList(null); setSel(null); bo.mail(folder).then((l) => { setList(l); setSel(l[0] || null); if (folder === "in") setCounts({ in: l.filter((m) => !m.read).length }); }).catch(setErr); }, [folder]);
  useEffect(() => { if (params.get("compose") === "1") setCompose({ to: params.get("to") || "", lead: params.get("lead") }); }, [params]);
  useEffect(() => {
    if (sel && !sel.read && sel.direction === "in") {
      bo.readMail(sel.id).then(() => { setList((l) => l?.map((m) => (m.id === sel.id ? { ...m, read: true } : m))); setCounts((c) => ({ in: Math.max(0, c.in - 1) })); }).catch(() => {});
    }
  }, [sel]);
  const rows = useMemo(() => (list || []).filter((m) => !q || `${m.from_addr} ${m.to_addr} ${m.subject} ${m.body_text}`.toLowerCase().includes(q.toLowerCase())), [list, q]);
  const doc = sel ? `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#0F1729;font-size:15px;line-height:1.6;margin:0;padding:4px 2px}img{max-width:100%}</style></head><body>${sel.body_html || (sel.body_text || "").replace(/</g, "&lt;").replace(/\n/g, "<br>")}</body></html>` : "";

  return (
    <div>
      <PageHead title="Boîte mail" sub="contact@voltcare.fr · les emails sont rattachés automatiquement aux fiches clients">
        <Btn onClick={() => setCompose({})}><PenSquare size={16} /> Nouveau message</Btn>
      </PageHead>
      <ErrorBox error={err} />
      <div className="grid overflow-hidden rounded-2xl bg-white shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06] lg:h-[calc(100vh-220px)] lg:min-h-[560px] lg:grid-cols-[380px_1fr]">
        <div className="flex min-h-0 flex-col border-r border-ink/[.06]">
          <div className="space-y-3 border-b border-ink/[.06] p-4">
            <div className="flex gap-1 rounded-xl bg-ink/[.05] p-1">
              {[["in", "Réception", counts.in], ["out", "Envoyés"]].map(([k, l, n]) => (
                <button key={k} onClick={() => setFolder(k)} className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-1.5 text-[13px] font-semibold ${folder === k ? "bg-white shadow-sm" : "text-ink/55"}`}>
                  {l}{n > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-[11px] text-white">{n}</span>}
                </button>
              ))}
            </div>
            <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher" className={`${inputCls} py-2 pl-9`} /></div>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {list === null && <li className="p-6 text-[14px] text-ink/45">Chargement…</li>}
            {list && rows.length === 0 && <Empty icon={Inbox} title="Aucun message" />}
            {rows.map((m) => {
              const who = folder === "in" ? nameOf(m.from_addr) : nameOf(m.to_addr);
              return (
                <li key={m.id}>
                  <button onClick={() => setSel(m)} className={`relative flex w-full gap-3 border-b border-ink/[.04] px-4 py-3.5 text-left transition ${sel?.id === m.id ? "bg-brand-50/70" : "hover:bg-ink/[.02]"}`}>
                    {sel?.id === m.id && <motion.span layoutId="mail-sel" className="absolute inset-y-0 left-0 w-[3px] bg-brand-600" />}
                    <Avatar name={who} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2"><span className={`truncate text-[14px] ${!m.read && folder === "in" ? "font-extrabold" : "font-semibold"}`}>{who}</span><span className="shrink-0 text-[11px] text-ink/45">{ago(m.created_at)}</span></div>
                      <div className={`truncate text-[13px] ${!m.read && folder === "in" ? "font-semibold text-ink" : "text-ink/75"}`}>{m.subject}</div>
                      <div className="truncate text-[12px] text-ink/45">{m.body_text}</div>
                    </div>
                    {!m.read && folder === "in" && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex min-h-[420px] min-w-0 flex-col">
          <AnimatePresence mode="wait">
            {sel ? (
              <motion.div key={sel.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex min-h-0 flex-1 flex-col">
                <div className="border-b border-ink/[.06] p-6">
                  <h2 className="text-[20px] font-extrabold tracking-[-0.02em]">{sel.subject}</h2>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Avatar name={nameOf(sel.from_addr)} size={40} />
                    <div className="min-w-0 flex-1 text-[13px]"><div className="font-semibold">{sel.from_addr}</div><div className="text-ink/50">à {sel.to_addr} · {date(sel.created_at)}</div></div>
                    {sel.lead_id && <Link to={`/admin/leads/${sel.lead_id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-ink/[.04] px-3 py-1.5 text-[13px] font-semibold hover:bg-ink/[.07]"><UserRound size={14} /> Fiche client</Link>}
                    {sel.direction === "in" && <Btn variant="soft" onClick={() => setCompose({ to: (sel.from_addr.match(/<(.+)>/)?.[1] || sel.from_addr), subject: `Re : ${sel.subject}`, body: `Bonjour,\n\n\n\nCordialement,\nMehdi – VoltCare\n\n> ${sel.body_text.slice(0, 300)}`, lead: sel.lead_id })}><Reply size={16} /> Répondre</Btn>}
                  </div>
                  {sel.error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-600">Non délivré : {sel.error}</p>}
                </div>
                <iframe title="Contenu de l'email" srcDoc={doc} className="min-h-[360px] w-full flex-1 px-6 py-4" />
              </motion.div>
            ) : <div className="grid flex-1 place-items-center"><Empty icon={Inbox} title="Sélectionnez un message" /></div>}
          </AnimatePresence>
        </div>
      </div>
      <Compose open={!!compose} preset={compose} onClose={() => { setCompose(null); setParams({}); }}
        onSent={(m) => { setCompose(null); setParams({}); if (folder === "out") { setList((l) => [m, ...(l || [])]); setSel(m); } else setFolder("out"); }} />
    </div>
  );
}
