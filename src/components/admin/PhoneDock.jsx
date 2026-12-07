import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Grid3x3, Mic, MicOff, Pause, Phone, PhoneIncoming, PhoneOff, PhoneOutgoing, Play, UserRound } from "lucide-react";
import { usePhone } from "../../context/PhoneContext";
import { Avatar } from "./kit";

export const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
export const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

function useTimer(from) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!from) return; const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, [from]);
  return from ? Math.max(0, Math.round((now - from) / 1000)) : 0;
}

/** Small status pill for the top bar. */
export function PhoneStatus() {
  const { status } = usePhone();
  const map = { ready: ["bg-emerald-500", "Téléphone prêt"], connecting: ["bg-amber-400 animate-pulse", "Connexion…"], error: ["bg-rose-500", "Téléphone hors ligne"], off: ["bg-slate-300", "Téléphone éteint"] };
  const [dot, label] = map[status];
  return (
    <Link to="/admin/telephone" title={label} className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-[13px] font-semibold text-ink/65 hover:bg-white">
      <span className="relative"><Phone size={18} /><span className={`absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full ring-2 ring-[#F5F7FB] ${dot}`} /></span>
      <span className="hidden xl:inline">{label}</span>
    </Link>
  );
}

/** The call card: floating on every admin page while a call rings or is in progress. */
export function CallCard({ inline = false }) {
  const { call, answer, hangup, toggleMute, toggleHold, dtmf } = usePhone();
  const [pad, setPad] = useState(false);
  const secs = useTimer(call?.state === "active" ? call.answeredAt : null);
  if (!call) return null;
  const who = call.lead?.name || call.name || call.number || "Numéro masqué";
  const ringing = call.state === "ringing";
  const label = ringing ? "Appel entrant" : call.state === "calling" ? "Appel en cours…" : call.held ? "En attente" : fmtTime(secs);

  return (
    <motion.div layout initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16 }}
      className={`${inline ? "" : "fixed bottom-5 right-5 z-[75] w-[340px]"} overflow-hidden rounded-3xl bg-ink text-white shadow-[0_30px_80px_-20px_rgba(15,23,41,.6)]`}>
      <div className="p-5">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-white/60">
          {call.direction === "in" ? <PhoneIncoming size={14} /> : <PhoneOutgoing size={14} />}
          <span>{label}</span>
          {call.direction === "in" && <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px]">Enregistré · rapport IA</span>}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span className="relative">
            {ringing && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/40" />}
            <Avatar name={who} size={52} />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[19px] font-extrabold tracking-[-0.02em]">{who}</div>
            <div className="truncate text-[13px] text-white/60">{call.number}{call.lead?.vehicle ? ` · ${call.lead.vehicle}` : ""}</div>
          </div>
        </div>
        {call.lead && (
          <Link to={`/admin/leads/${call.lead.id}`} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-[12px] font-semibold hover:bg-white/15">
            <UserRound size={13} /> Ouvrir la fiche client
          </Link>
        )}
        <AnimatePresence>
          {pad && call.state === "active" && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-4 grid grid-cols-3 gap-2">
                {KEYS.map((k) => <button key={k} onClick={() => dtmf(k)} className="rounded-xl bg-white/10 py-2.5 text-[17px] font-bold hover:bg-white/20">{k}</button>)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-center gap-3 border-t border-white/10 bg-white/[.04] px-5 py-4">
        {ringing ? (
          <>
            <button onClick={hangup} aria-label="Refuser" className="grid h-14 w-14 place-items-center rounded-full bg-rose-500 hover:bg-rose-600"><PhoneOff size={22} /></button>
            <button onClick={answer} aria-label="Répondre" className="flex h-14 items-center gap-2 rounded-full bg-emerald-500 px-6 text-[15px] font-bold hover:bg-emerald-600"><Phone size={20} /> Répondre</button>
          </>
        ) : (
          <>
            <button onClick={toggleMute} disabled={call.state !== "active"} aria-label={call.muted ? "Réactiver le micro" : "Couper le micro"} className={`grid h-12 w-12 place-items-center rounded-full disabled:opacity-40 ${call.muted ? "bg-white text-ink" : "bg-white/10 hover:bg-white/20"}`}>{call.muted ? <MicOff size={19} /> : <Mic size={19} />}</button>
            <button onClick={toggleHold} disabled={call.state !== "active"} aria-label={call.held ? "Reprendre" : "Mettre en attente"} className={`grid h-12 w-12 place-items-center rounded-full disabled:opacity-40 ${call.held ? "bg-white text-ink" : "bg-white/10 hover:bg-white/20"}`}>{call.held ? <Play size={19} /> : <Pause size={19} />}</button>
            <button onClick={() => setPad((p) => !p)} disabled={call.state !== "active"} aria-label="Clavier" className={`grid h-12 w-12 place-items-center rounded-full disabled:opacity-40 ${pad ? "bg-white text-ink" : "bg-white/10 hover:bg-white/20"}`}><Grid3x3 size={19} /></button>
            <button onClick={hangup} aria-label="Raccrocher" className="grid h-12 w-12 place-items-center rounded-full bg-rose-500 hover:bg-rose-600"><PhoneOff size={19} /></button>
          </>
        )}
      </div>
    </motion.div>
  );
}

export default function PhoneDock({ hidden }) {
  const { call } = usePhone();
  return <AnimatePresence>{call && !hidden && <CallCard key={call.id} />}</AnimatePresence>;
}
