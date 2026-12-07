import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Delete, Loader2, Phone, PhoneIncoming, PhoneMissed, PhoneOutgoing, Settings2, Sparkles, Wifi, WifiOff } from "lucide-react";
import { usePhone } from "../../context/PhoneContext";
import { CallCard, KEYS, fmtTime } from "../../components/admin/PhoneDock";
import { Avatar, Btn, Field, PageHead, Panel, Pill, Toggle, inputCls } from "../../components/admin/kit";

const STATUS = {
  ready: ["bg-emerald-50 text-emerald-700 ring-emerald-600/20", Wifi, "Connecté au standard : les appels du garage sonnent ici"],
  connecting: ["bg-amber-50 text-amber-700 ring-amber-500/25", Loader2, "Connexion au standard…"],
  error: ["bg-rose-50 text-rose-700 ring-rose-500/20", WifiOff, "Hors ligne"],
  off: ["bg-slate-100 text-slate-600 ring-slate-300", WifiOff, "Téléphone éteint"],
};

function Settings() {
  const { config, saveConfig, connect, disconnect, status } = usePhone();
  const [f, setF] = useState(config);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = (e) => { e.preventDefault(); saveConfig(f); connect(f); };
  return (
    <form onSubmit={save} className="space-y-4">
      <Field label="Adresse du standard (WebSocket)"><input className={inputCls} value={f.server} onChange={set("server")} placeholder="wss://pbx.garage.tn:8089/ws" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Poste (extension)"><input className={inputCls} value={f.extension} onChange={set("extension")} placeholder="101" /></Field>
        <Field label="Mot de passe du poste"><input type="password" className={inputCls} value={f.password} onChange={set("password")} autoComplete="new-password" /></Field>
      </div>
      <Field label="Nom affiché"><input className={inputCls} value={f.name} onChange={set("name")} placeholder="Sami" /></Field>
      <div className="flex items-center justify-between rounded-xl bg-ink/[.03] px-4 py-3">
        <div><div className="text-[14px] font-semibold">Connexion automatique</div><div className="text-[12px] text-ink/50">Le téléphone se connecte à l'ouverture du back-office</div></div>
        <Toggle checked={!!f.autoConnect} onChange={(v) => setF({ ...f, autoConnect: v })} label="Connexion automatique" />
      </div>
      <div className="flex gap-2">
        <Btn className="flex-1">Enregistrer et se connecter</Btn>
        {status !== "off" && <Btn type="button" variant="ghost" onClick={disconnect}>Déconnecter</Btn>}
      </div>
      <p className="text-[12px] leading-relaxed text-ink/45">Ces réglages restent dans ce navigateur. Chaque employé utilise son propre poste.</p>
    </form>
  );
}

export default function Telephone() {
  const { status, error, call, history, config } = usePhone();
  const phone = usePhone();
  const [num, setNum] = useState("");
  const [showSettings, setShowSettings] = useState(!config.password);
  const [cls, Icon, label] = STATUS[status];
  const dial = () => { if (phone.dial(num)) setNum(""); };

  return (
    <div>
      <PageHead title="Téléphone" sub="Répondez aux clients depuis le navigateur. Les appels reçus sur le numéro du garage sont enregistrés, et le rapport IA arrive dans Appels IA.">
        <span className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold ring-1 ${cls}`}><Icon size={16} className={status === "connecting" ? "animate-spin" : ""} />{label}</span>
        <Btn variant="ghost" onClick={() => setShowSettings((s) => !s)}><Settings2 size={16} /> Réglages</Btn>
      </PageHead>
      {error && status !== "ready" && <div className="mb-5 rounded-xl bg-rose-50 px-4 py-3 text-[14px] text-rose-700 ring-1 ring-rose-200">{error}</div>}

      <div className="grid items-start gap-6 xl:grid-cols-[380px_1fr]">
        <div className="space-y-6">
          <AnimatePresence initial={false}>
            {showSettings && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <Panel title="Mon poste"><Settings /></Panel>
              </motion.div>
            )}
          </AnimatePresence>

          {call ? <CallCard inline /> : (
            <Panel title="Composer">
              <div className="relative">
                <input value={num} onChange={(e) => setNum(e.target.value.replace(/[^\d+*#]/g, ""))} onKeyDown={(e) => e.key === "Enter" && dial()}
                  placeholder="Numéro ou poste" aria-label="Numéro à appeler"
                  className="w-full rounded-2xl bg-ink/[.04] px-4 py-4 text-center text-[26px] font-bold tracking-[0.06em] outline-none placeholder:text-[16px] placeholder:font-medium placeholder:tracking-normal placeholder:text-ink/35 focus:bg-white focus:ring-2 focus:ring-brand-600/40" />
                {num && <button onClick={() => setNum((n) => n.slice(0, -1))} aria-label="Effacer" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-ink/40 hover:bg-white hover:text-ink"><Delete size={18} /></button>}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {KEYS.map((k) => (
                  <button key={k} onClick={() => setNum((n) => n + k)} className="rounded-2xl bg-white py-3.5 text-[22px] font-bold ring-1 ring-ink/[.08] transition hover:bg-brand-50 hover:ring-brand-600/20 active:scale-95">{k}</button>
                ))}
              </div>
              <button onClick={dial} disabled={status !== "ready" || !num}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-4 text-[16px] font-bold text-white shadow-[0_12px_24px_-12px_rgba(16,185,129,.8)] transition hover:bg-emerald-600 disabled:opacity-40">
                <Phone size={19} /> Appeler
              </button>
              {status !== "ready" && <p className="mt-3 text-center text-[12px] text-ink/45">Connectez le téléphone dans Réglages pour appeler.</p>}
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Appels de cette session" action={<Link to="/admin/appels" className="text-[13px] font-semibold text-brand-600 hover:underline">Tous les rapports</Link>} pad={false}>
            {history.length === 0 ? (
              <div className="px-6 pb-8 pt-4 text-[14px] text-ink/50">Aucun appel pour le moment. Quand un client appelle le numéro du garage, la fiche s'affiche ici et le téléphone sonne sur toutes les pages du back-office.</div>
            ) : (
              <ul className="px-3 pb-3 pt-2">
                {history.map((h) => {
                  const missed = h.direction === "in" && !h.duration;
                  const DirIcon = missed ? PhoneMissed : h.direction === "in" ? PhoneIncoming : PhoneOutgoing;
                  return (
                    <li key={h.id} className="flex items-center gap-3 rounded-xl px-2.5 py-3 hover:bg-fog">
                      <Avatar name={h.lead?.name || h.name || h.number || "?"} size={38} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2"><span className="truncate font-semibold">{h.lead?.name || h.name || h.number}</span><DirIcon size={14} className={missed ? "text-rose-500" : "text-ink/40"} /></div>
                        <div className="text-[12px] text-ink/50">{new Date(h.startedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} · {h.number}{h.duration ? ` · ${fmtTime(h.duration)}` : missed ? " · manqué" : ""}</div>
                      </div>
                      {h.reportId ? (
                        <Link to={`/admin/appels/${h.reportId}`} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-[12px] font-bold text-brand-700 hover:bg-brand-100"><Sparkles size={13} /> Rapport IA{h.alerts?.length ? ` · ${h.alerts.length} alerte${h.alerts.length > 1 ? "s" : ""}` : ""}</Link>
                      ) : h.reportPending ? (
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink/50"><Loader2 size={13} className="animate-spin" /> Analyse IA…</span>
                      ) : h.recorded ? <Pill cls="bg-ink/[.05] text-ink/50">Rapport dans Appels IA</Pill> : h.direction === "out" ? <Pill cls="bg-ink/[.05] text-ink/50">Sortant</Pill> : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
          <Panel title="Comment ça marche">
            <ol className="space-y-3 text-[14px] text-ink/70">
              {[["Le client appelle le numéro du garage.", "Le standard enregistre l'appel et fait sonner les postes de l'équipe."],
                ["Vous répondez ici, dans le navigateur.", "Casque conseillé. La fiche du client s'ouvre si son numéro est connu."],
                ["Vous raccrochez.", "L'enregistrement part vers VoltCare : transcription, rapport, alertes, email au gérant, environ 1 minute après."]].map(([a, b], i) => (
                <li key={a} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-[13px] font-bold text-brand-700">{i + 1}</span><span><b className="text-ink">{a}</b> {b}</span></li>
              ))}
            </ol>
            <p className="mt-4 flex items-center gap-2 text-[12px] text-ink/45"><CheckCircle2 size={14} className="text-emerald-500" /> Les appels sortants ne sont pas enregistrés.</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
