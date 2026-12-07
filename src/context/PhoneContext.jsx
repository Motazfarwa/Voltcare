/* Softphone for the back-office: the employee's extension on the garage phone system
   (FreePBX / Asterisk), over SIP WebSocket + WebRTC, using JsSIP.

   - Incoming calls ring on every admin page (PhoneDock) and can be answered in the browser.
   - Calls to the garage number go through the VoltCare listener on the PBX: after hang-up the
     recording is uploaded and the AI report appears in "Appels IA" (we poll for it here).
*/
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import JsSIP from "jssip";
import { api, bo } from "../lib/api";

const KEY = "voltcare_phone";
const PhoneContext = createContext(null);
export const usePhone = () => useContext(PhoneContext);

export const DEFAULT_PHONE = { server: "ws://localhost:8088/ws", extension: "101", password: "", name: "", autoConnect: true };

function loadConfig() {
  try { return { ...DEFAULT_PHONE, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...DEFAULT_PHONE }; }
}
const digits = (s = "") => s.replace(/\D/g, "");

/** Classic two-tone ring, generated (no audio file to load). */
function makeRinger() {
  let ctx, timer;
  const beep = () => {
    if (!ctx) return;
    const t = ctx.currentTime;
    [0, 0.45].forEach((d) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 440; o.connect(g); g.connect(ctx.destination);
      const o2 = ctx.createOscillator(); o2.frequency.value = 480; o2.connect(g);
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.12, t + d + 0.02);
      g.gain.setValueAtTime(0.12, t + d + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.4);
      o.start(t + d); o2.start(t + d); o.stop(t + d + 0.42); o2.stop(t + d + 0.42);
    });
  };
  return {
    start() {
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.(); } catch { return; }
      if (timer) return;
      beep(); timer = setInterval(beep, 3000);
    },
    stop() { clearInterval(timer); timer = null; },
  };
}

export function PhoneProvider({ children }) {
  const [config, setConfigState] = useState(loadConfig);
  const [status, setStatus] = useState("off"); // off | connecting | ready | error
  const [error, setError] = useState("");
  const [call, setCall] = useState(null);
  const [history, setHistory] = useState([]);
  const ua = useRef(null);
  const session = useRef(null);
  const audio = useRef(null);
  const ringer = useRef(makeRinger());
  const callRef = useRef(null);
  useEffect(() => { callRef.current = call; }, [call]);

  if (!audio.current && typeof document !== "undefined") {
    audio.current = document.createElement("audio");
    audio.current.autoplay = true;
  }

  const saveConfig = (c) => {
    setConfigState(c);
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* ignore */ }
  };

  const findLead = async (number) => {
    const d = digits(number).slice(-8);
    if (d.length < 6) return null;
    try { const r = await bo.leads({ q: d }); return r[0] || null; } catch { return null; }
  };

  // After a recorded call: wait for the AI report to appear in Appels IA
  const watchReport = useCallback((entry) => {
    const want = digits(entry.number).slice(-8);
    let tries = 0;
    const tick = async () => {
      tries += 1;
      try {
        const calls = await api.adminCalls({ channel: "phone" });
        const hit = calls.find((c) => digits(c.from_number).endsWith(want) && new Date(c.started_at).getTime() >= entry.startedAt - 180000 && c.report);
        if (hit) {
          setHistory((h) => h.map((x) => (x.id === entry.id ? { ...x, reportId: hit.id, reportPending: false, alerts: hit.report.alerts || [] } : x)));
          return;
        }
      } catch { /* backend busy: retry */ }
      if (tries < 24) setTimeout(tick, 7000);
      else setHistory((h) => h.map((x) => (x.id === entry.id ? { ...x, reportPending: false } : x)));
    };
    setTimeout(tick, 5000);
  }, []);

  const attachSession = useCallback((s, direction) => {
    session.current = s;
    const remote = s.remote_identity;
    const number = remote?.uri?.user || "";
    const id = `${Date.now()}`;
    const base = { id, direction, number, name: remote?.display_name || "", state: direction === "in" ? "ringing" : "calling", startedAt: Date.now(), answeredAt: null, muted: false, held: false, lead: null };
    callRef.current = base;
    setCall(base);
    findLead(number).then((lead) => lead && setCall((c) => (c && c.id === id ? { ...c, lead } : c)));
    if (direction === "in") ringer.current.start();

    const bindAudio = (pc) => {
      pc.addEventListener("track", (e) => { if (audio.current) { audio.current.srcObject = e.streams[0]; audio.current.play?.().catch(() => {}); } });
    };
    if (s.connection) bindAudio(s.connection);
    s.on("peerconnection", (e) => bindAudio(e.peerconnection));
    s.on("progress", () => setCall((c) => (c && c.id === id ? { ...c, state: direction === "in" ? "ringing" : "calling" } : c)));
    s.on("accepted", () => {
      if (callRef.current?.id === id) callRef.current = { ...callRef.current, answeredAt: callRef.current.answeredAt || Date.now() };
      setCall((c) => (c && c.id === id ? { ...c, state: "active", answeredAt: c.answeredAt || Date.now() } : c));
    });
    s.on("confirmed", () => { ringer.current.stop(); setCall((c) => (c && c.id === id ? { ...c, state: "active", answeredAt: c.answeredAt || Date.now() } : c)); });
    s.on("hold", () => setCall((c) => (c && c.id === id ? { ...c, held: true } : c)));
    s.on("unhold", () => setCall((c) => (c && c.id === id ? { ...c, held: false } : c)));
    const finish = (e) => {
      ringer.current.stop();
      session.current = null;
      const c = callRef.current && callRef.current.id === id ? callRef.current : base;
      const talked = c.answeredAt ? Math.round((Date.now() - c.answeredAt) / 1000) : 0;
      // Calls coming in to the garage number are recorded and analysed by the PBX
      const recorded = direction === "in" && talked > 0;
      const entry = { ...c, state: "ended", endedAt: Date.now(), duration: talked, cause: e?.cause || "", recorded, reportPending: recorded };
      setHistory((h) => [entry, ...h].slice(0, 30));
      if (recorded) watchReport(entry);
      setCall((cur) => (cur && cur.id === id ? null : cur));
    };
    s.on("ended", finish);
    s.on("failed", finish);
  }, [watchReport]);

  const disconnect = useCallback(() => {
    try { session.current?.terminate(); } catch { /* ignore */ }
    try { ua.current?.stop(); } catch { /* ignore */ }
    ua.current = null;
    setStatus("off");
  }, []);

  const connect = useCallback((cfg = config) => {
    disconnect();
    if (!cfg.server || !cfg.extension || !cfg.password) { setStatus("error"); setError("Renseignez le serveur, le poste et le mot de passe."); return; }
    let host;
    try { host = new URL(cfg.server).hostname; } catch { setStatus("error"); setError("Adresse du serveur invalide (ex. wss://pbx.garage.tn:8089/ws)."); return; }
    setStatus("connecting"); setError("");
    try {
      const socket = new JsSIP.WebSocketInterface(cfg.server);
      const agent = new JsSIP.UA({
        sockets: [socket], uri: `sip:${cfg.extension}@${host}`, password: cfg.password,
        display_name: cfg.name || undefined, register: true, session_timers: false, connection_recovery_min_interval: 2, connection_recovery_max_interval: 20,
      });
      agent.on("registered", () => { setStatus("ready"); setError(""); });
      agent.on("unregistered", () => setStatus((s) => (s === "ready" ? "connecting" : s)));
      agent.on("registrationFailed", (e) => { setStatus("error"); setError(e.cause === "Authentication Error" ? "Poste ou mot de passe refusé par le standard." : `Enregistrement refusé : ${e.cause}`); });
      agent.on("disconnected", () => { setStatus((s) => (s === "off" ? s : "error")); setError("Standard injoignable : vérifiez l'adresse et que le serveur téléphonique est démarré."); });
      agent.on("newRTCSession", ({ session: s, originator }) => {
        if (originator === "remote" && session.current) { s.terminate({ status_code: 486 }); return; } // busy
        attachSession(s, originator === "remote" ? "in" : "out");
      });
      agent.start();
      ua.current = agent;
    } catch (e) { setStatus("error"); setError(e.message); }
  }, [config, disconnect, attachSession]);

  useEffect(() => {
    if (config.autoConnect && config.password) connect(config);
    return () => { try { ua.current?.stop(); } catch { /* ignore */ } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const media = { mediaConstraints: { audio: true, video: false }, pcConfig: { iceServers: [] }, rtcOfferConstraints: { offerToReceiveAudio: true, offerToReceiveVideo: false } };

  const actions = useMemo(() => ({
    answer: () => { ringer.current.stop(); session.current?.answer(media); },
    hangup: () => { ringer.current.stop(); try { session.current?.terminate(); } catch { /* ignore */ } },
    dial: (number) => {
      const target = (number || "").replace(/[^\d+*#]/g, "");
      if (!ua.current || status !== "ready" || !target || session.current) return false;
      try { ua.current.call(`sip:${target}@${new URL(config.server).hostname}`, media); return true; } catch (e) { setError(e.message); return false; }
    },
    toggleMute: () => {
      const s = session.current; if (!s) return;
      const muted = s.isMuted().audio;
      muted ? s.unmute({ audio: true }) : s.mute({ audio: true });
      setCall((c) => (c ? { ...c, muted: !muted } : c));
    },
    toggleHold: () => { const s = session.current; if (!s) return; s.isOnHold().local ? s.unhold() : s.hold(); },
    dtmf: (d) => { try { session.current?.sendDTMF(d); } catch { /* ignore */ } },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [status, config.server]);

  const value = { config, saveConfig, status, error, call, history, connect, disconnect, ...actions };
  return <PhoneContext.Provider value={value}>{children}</PhoneContext.Provider>;
}
