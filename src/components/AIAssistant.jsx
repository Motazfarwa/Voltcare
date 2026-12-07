import { useEffect, useRef, useState } from "react";
import { Bot, Mic, MicOff, Send, Volume2, VolumeX, X } from "lucide-react";
import { api } from "../lib/api";
import { SITE } from "../site/config";
import { PHONE, PHONE_HREF } from "../lib/format";

/**
 * Floating AI assistant = the web version of the phone agent.
 * Same backend brain; when the visitor closes the chat, the discussion is analysed
 * and the report is emailed to the manager (exactly like a phone call).
 * Voice: speech-to-text with the browser's SpeechRecognition (Chrome/Edge/Safari),
 * text-to-speech with speechSynthesis.
 */
const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [sid, setSid] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [ended, setEnded] = useState(false);
  const [listening, setListening] = useState(false);
  const [voice, setVoice] = useState(false);
  const [error, setError] = useState(null);
  const recRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);
  // any page can open the chat: window.dispatchEvent(new Event("open-assistant"))
  const startRef = useRef(null);
  useEffect(() => {
    const on = () => startRef.current?.();
    window.addEventListener("open-assistant", on);
    return () => window.removeEventListener("open-assistant", on);
  }, []);

  const speak = (t) => {
    if (!voice || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "fr-FR";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  const start = async () => {
    setOpen(true);
    if (sid && !ended) return;
    setMsgs([]); setEnded(false); setError(null); setBusy(true);
    try {
      const r = await api.assistantStart();
      setSid(r.call_sid);
      setMsgs([{ role: "agent", content: r.reply }]);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  startRef.current = start;

  const send = async (value) => {
    const content = (value ?? text).trim();
    if (!content || !sid || busy || ended) return;
    setText("");
    setMsgs((m) => [...m, { role: "caller", content }]);
    setBusy(true);
    try {
      const r = await api.assistantSend(sid, content);
      setMsgs((m) => [...m, { role: "agent", content: r.reply }]);
      speak(r.reply);
      if (r.ended) setEnded(true);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const close = async () => {
    setOpen(false);
    window.speechSynthesis?.cancel();
    if (sid && !ended && msgs.some((m) => m.role === "caller")) {
      setEnded(true);
      api.assistantEnd(sid).catch(() => {});
    }
  };

  const toggleMic = () => {
    if (!SR) return;
    if (listening) { recRef.current?.stop(); return; }
    const rec = new SR();
    rec.lang = "fr-FR";
    rec.interimResults = false;
    rec.onresult = (e) => send(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <>
      {!open && (
        <button onClick={start} className="fixed bottom-[92px] right-4 z-40 flex items-center gap-2 lg:bottom-5 lg:right-5 rounded-full bg-surface/80 py-2.5 pl-2.5 pr-2.5 font-semibold text-ink shadow-glow sm:pr-5 ring-1 ring-brand-500/40 backdrop-blur-xl transition hover:-translate-y-0.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-charge text-white">
            <Bot size={20} /><span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-volt animate-pulse2" />
          </span>
          <span className="hidden sm:inline">Assistant IA</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-4 right-4 z-50 flex h-[560px] max-h-[85vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl bg-surface shadow-lift ring-1 ring-ink/10 animate-fade-up">
          <div className="flex items-center gap-3 border-b border-ink/10 bg-surface p-4 text-ink">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-charge text-white"><Bot size={20} /></div>
            <div className="flex-1">
              <div className="font-semibold">{SITE.assistant}</div>
              <div className="text-xs opacity-90">IA · répond 24h/24 · transmet à un conseiller</div>
            </div>
            <button onClick={() => setVoice(!voice)} title="Réponses vocales" className="rounded-lg p-1.5 hover:bg-ink/10">{voice ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
            <button onClick={close} className="rounded-lg p-1.5 hover:bg-ink/10" aria-label="Fermer"><X size={18} /></button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-fog p-4">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === "caller" ? "justify-end" : ""}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 whitespace-pre-line text-sm leading-6 ${m.role === "caller" ? "rounded-br-sm bg-brand-600 text-white" : "rounded-bl-sm bg-fog ring-1 ring-ink/10"}`}>{m.content}</div>
              </div>
            ))}
            {busy && <div className="flex gap-1 px-2">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-ink/40" style={{ animationDelay: `${i * 120}ms` }} />)}</div>}
            {error && <div className="rounded-xl bg-alert/5 p-3 text-xs text-alert">{error}</div>}
            {ended && (
              <div className="rounded-xl bg-brand-50 p-3 text-center text-xs text-brand-800">
                Conversation terminée — un conseiller a reçu votre demande.
                <button onClick={() => { setSid(null); setEnded(false); start(); }} className="mt-2 block w-full font-semibold underline">Nouvelle conversation</button>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2 border-t border-ink/10 p-3">
            {SR && (
              <button type="button" onClick={toggleMic} disabled={ended} title="Parler"
                className={`rounded-xl p-2.5 ${listening ? "bg-alert/50 text-white animate-pulse" : "bg-fog text-ink/65"}`}>
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            )}
            <input className="input py-2.5" placeholder={ended ? "Conversation terminée" : "Écrivez votre message…"} value={text}
              onChange={(e) => setText(e.target.value)} disabled={ended || !sid} />
            <button className="btn-primary p-2.5" disabled={!text.trim() || busy || ended} aria-label="Envoyer"><Send size={18} /></button>
          </form>
          <a href={PHONE_HREF} className="border-t border-ink/5 py-2 text-center text-xs text-ink/55 hover:text-brand-700">Préférez le téléphone ? {PHONE}</a>
        </div>
      )}
    </>
  );
}
