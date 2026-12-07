import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, CheckCircle2, Download, Euro, FileText, Pencil, Receipt, Send, ThumbsDown, User, XCircle } from "lucide-react";
import { bo } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { DOC_STATUS, date, eur2 } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Btn, Field, Loading, Modal, Panel, Pill, inputCls } from "../../components/admin/kit";

function Toast({ msg }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
          className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2.5 rounded-2xl bg-ink px-5 py-3 text-[14px] font-semibold text-white shadow-2xl">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500"><Check size={14} strokeWidth={3} /></span>{msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function DocumentView() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: d, loading, error, setData } = useFetch(() => bo.document(id), [id]);
  const [modal, setModal] = useState(null);
  const [to, setTo] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [toast, setToast] = useState(null);
  const frame = useRef(null);
  const flash = (m) => { setToast(m); setTimeout(() => setToast(null), 2600); };

  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const isQuote = d.kind === "devis";
  const label = isQuote ? "devis" : "facture";

  const run = async (fn, done) => {
    setBusy(true); setErr(null);
    try { await fn(); setModal(null); done && flash(done); } catch (e) { setErr(e); } finally { setBusy(false); }
  };
  const openSend = () => {
    setTo(d.client_email || "");
    setMsg(`Bonjour ${d.client_name},\n\nVeuillez trouver ci-dessous votre ${label} n° ${d.number} d'un montant de ${eur2(d.total)} TTC.\n\nNous restons à votre disposition pour toute question.\n\nCordialement,\nL'équipe VoltCare`);
    setModal("send");
  };
  const print = () => {
    const w = frame.current?.contentWindow;
    if (w) { w.focus(); w.print(); }
  };
  const steps = isQuote
    ? [["Créé", d.issued_at], ["Envoyé", d.sent_at], [d.status === "refuse" ? "Refusé" : "Accepté", d.accepted_at || (d.status === "refuse" ? d.issued_at : null)]]
    : [["Émise", d.issued_at], ["Envoyée", d.sent_at], ["Payée", d.paid_at]];

  return (
    <div>
      <Link to="/admin/documents" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink/50 hover:text-ink"><ArrowLeft size={16} /> Devis & factures</Link>
      <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`grid h-11 w-11 place-items-center rounded-xl ${isQuote ? "bg-sky-50 text-sky-600" : "bg-amber-50 text-amber-600"}`}>{isQuote ? <FileText size={20} /> : <Receipt size={20} />}</span>
          <div>
            <div className="flex items-center gap-2.5"><h1 className="text-[24px] font-extrabold tracking-[-0.03em]">{isQuote ? "Devis" : "Facture"} {d.number}</h1><Pill cls={DOC_STATUS[d.status]?.cls}>{DOC_STATUS[d.status]?.label}</Pill></div>
            <p className="text-[14px] text-ink/55">{d.client_name} · {eur2(d.total)} TTC</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn variant="ghost" onClick={print}><Download size={16} /> Télécharger le PDF</Btn>
          {["brouillon", "envoye"].includes(d.status) && <Btn variant="ghost" onClick={() => nav(`/admin/documents/${d.id}/modifier`)}><Pencil size={16} /> Modifier</Btn>}
          {isQuote && d.status === "envoye" && <Btn variant="danger" onClick={() => run(async () => setData(await bo.refuseQuote(d.id)), "Devis marqué comme refusé")}><ThumbsDown size={16} /> Refusé</Btn>}
          {isQuote && d.status === "envoye" && <Btn variant="success" onClick={() => setModal("accept")}><CheckCircle2 size={16} /> Devis accepté</Btn>}
          {!isQuote && d.status !== "payee" && d.status !== "brouillon" && <Btn variant="success" onClick={() => run(async () => setData(await bo.payInvoice(d.id)), "Paiement enregistré")}><Euro size={16} /> Marquer payée</Btn>}
          {d.status !== "payee" && d.status !== "accepte" && d.status !== "refuse" && <Btn onClick={openSend}><Send size={16} /> {d.sent_at ? "Renvoyer" : "Envoyer"} par email</Btn>}
        </div>
      </div>
      <ErrorBox error={err} />

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">
        <div className="rounded-2xl bg-[#E9EDF4] p-4 ring-1 ring-ink/[.05] sm:p-8">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
            className="mx-auto max-w-[800px] overflow-hidden rounded-md bg-white shadow-[0_30px_60px_-30px_rgba(15,23,41,.45)]">
            <iframe ref={frame} title={`Aperçu ${d.number}`} srcDoc={d.html} className="block h-[1080px] w-full" />
          </motion.div>
        </div>

        <div className="space-y-6 xl:sticky xl:top-24">
          <Panel title="Suivi">
            <ol className="space-y-4">
              {steps.map(([s, at], i) => (
                <li key={s} className="flex items-center gap-3">
                  <span className={`grid h-8 w-8 place-items-center rounded-full ${at ? (s === "Refusé" ? "bg-rose-500 text-white" : "bg-emerald-500 text-white") : "bg-ink/[.06] text-ink/35"}`}>{at ? (s === "Refusé" ? <XCircle size={15} /> : <Check size={15} strokeWidth={3} />) : i + 1}</span>
                  <div><div className={`text-[14px] font-semibold ${at ? "" : "text-ink/45"}`}>{s}</div><div className="text-[12px] text-ink/45">{at ? date(at) : "En attente"}</div></div>
                </li>
              ))}
            </ol>
          </Panel>
          <Panel title="Client">
            <div className="space-y-1.5 text-[14px]">
              <div className="flex items-center gap-2 font-semibold"><User size={15} className="text-ink/40" />{d.client_name}</div>
              <div className="text-ink/60">{d.client_email}</div><div className="text-ink/60">{d.client_phone}</div><div className="text-ink/60">{d.vehicle}</div>
              {d.lead_id && <Link to={`/admin/leads/${d.lead_id}`} className="mt-2 inline-block font-semibold text-brand-600 hover:underline">Ouvrir la fiche client</Link>}
            </div>
          </Panel>
          {d.quote_id && <Panel title="Devis d'origine"><Link to={`/admin/documents/${d.quote_id}`} className="font-semibold text-brand-600 hover:underline">Voir le devis</Link></Panel>}
        </div>
      </div>

      <Modal open={modal === "send"} onClose={() => setModal(null)} title={`Envoyer le ${label} ${d.number}`} width={600}>
        <div className="space-y-4">
          <Field label="Destinataire"><input className={inputCls} type="email" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
          <Field label="Message"><textarea rows={8} className={inputCls} value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
          <div className="flex items-center gap-3 rounded-xl bg-ink/[.03] p-3 text-[13px] text-ink/60"><FileText size={18} className="text-brand-600" /> Le {label} {d.number} ({eur2(d.total)}) est inclus dans l'email.</div>
          <ErrorBox error={err} />
          <div className="flex justify-end gap-2"><Btn variant="ghost" onClick={() => setModal(null)}>Annuler</Btn>
            <Btn disabled={busy || !to} onClick={() => run(async () => setData(await bo.sendDocument(d.id, { to, message: msg })), `${isQuote ? "Devis envoyé" : "Facture envoyée"} à ${to}`)}><Send size={16} /> {busy ? "Envoi…" : "Envoyer"}</Btn></div>
        </div>
      </Modal>

      <Modal open={modal === "accept"} onClose={() => setModal(null)} title="Le client a accepté le devis" width={520}>
        <p className="text-[15px] leading-relaxed text-ink/65">Souhaitez-vous créer la facture correspondante ({eur2(d.total)}) maintenant ?</p>
        <div className="mt-6 grid gap-2">
          <Btn disabled={busy} onClick={() => run(async () => { const r = await bo.acceptQuote(d.id, true); nav(`/admin/documents/${r.invoice.id}`); }, "Devis accepté · facture créée")}><Receipt size={16} /> Créer la facture</Btn>
          <Btn variant="ghost" disabled={busy} onClick={() => run(async () => { const r = await bo.acceptQuote(d.id, false); setData(r.quote); }, "Devis accepté")}>Juste accepter, sans facture</Btn>
        </div>
      </Modal>
      <Toast msg={toast} />
    </div>
  );
}
