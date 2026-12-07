import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { Words } from "./motion";
import { SITE } from "../site/config";
import PageBanner from "../site/PageBanner";
import { Photo } from "../site/media";
import { CARS } from "../site/photos";

export { default as Logo } from "../site/Logo";

/* VoltCare inner pages: one real photo per page. */
const BANNERS = [
  ["/boutique", CARS.chargePlug, "Prise de recharge branchée sur une voiture électrique"],
  ["/services", CARS.mechanic, "Technicien au travail dans le compartiment moteur"],
  ["/contact", CARS.corollaHybrid, "Toyota Corolla hybride blanche"],
  ["/diagnostic", CARS.headlight, "Phare d'une voiture électrique rouge"],
  ["/codes-defaut", CARS.evFront, "Voiture électrique de face au coucher du soleil"],
  ["/symptomes", CARS.priusRoad, "Toyota Prius sur une route de montagne"],
  ["/modeles", CARS.teslaDusk, "Voiture électrique sur la route au crépuscule"],
  ["/guides", CARS.evParking, "Voiture électrique en charge sur un parking"],
  ["/suivi-commande", CARS.camry, "Toyota hybride grise"],
  ["/commande", CARS.evSign, "Place de recharge pour véhicule électrique"],
];

/** Inner-page header: a real car photo with slow zoom, breadcrumb and words that rise. */
export function PageHeader({ chip, title, highlight, subtitle, children }) {
  const { pathname } = useLocation();
  if (SITE.slug !== "voltcare") return <PageBanner chip={chip} title={title} highlight={highlight} subtitle={subtitle}>{children}</PageBanner>;
  const [, src, alt] = BANNERS.find(([p]) => pathname.startsWith(p)) || ["", CARS.teslaDusk, ""];
  const text = `${title}${highlight ? ` ${highlight}` : ""}`;
  return (
    <section className="container-x pt-3">
      <div className="relative overflow-hidden rounded-[32px] bg-[#060A14] text-white shadow-lift">
        <Photo src={src} alt={alt} art="car" tone="dark" zoom className="absolute inset-0 opacity-70" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,10,20,.92)_0%,rgba(6,10,20,.65)_55%,rgba(6,10,20,.25)_100%)]" />
        <div aria-hidden="true" className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-brand-600/35 blur-[100px]" />
        <div className="relative px-7 py-14 sm:px-12 sm:py-20">
          {chip && (
            <motion.nav initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} aria-label="Fil d'Ariane"
              className="flex items-center gap-1.5 text-[14px] font-medium text-white/65">
              <Link to="/" className="hover:text-white">Accueil</Link><ChevronRight size={14} /><span className="text-[#6EF0C0]">{chip}</span>
            </motion.nav>
          )}
          <Words text={text} className="mt-4 max-w-3xl text-[36px] font-bold leading-[1.06] sm:text-[54px]" />
          {subtitle && <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-5 max-w-2xl text-[17.5px] leading-relaxed text-white/75">{subtitle}</motion.p>}
          {children && <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.45 }} className="mt-8">{children}</motion.div>}
        </div>
        <motion.div aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.2, delay: 0.2 }}
          className="relative h-1 origin-left bg-gradient-to-r from-brand-600 via-charge to-[#6EF0C0]" />
      </div>
    </section>
  );
}

export function Spinner({ label = "Chargement…" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink/55">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      {label}
    </div>
  );
}

export function ErrorBox({ error }) {
  if (!error) return null;
  return <div className="rounded-2xl bg-alert/10 px-4 py-3 text-sm text-alert ring-1 ring-alert/25">{error.message || String(error)}</div>;
}

export function Severity({ value }) {
  return (
    <span className="inline-flex gap-[3px]" title={`Gravité ${value}/5`} aria-label={`Gravité ${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-1.5 w-3 rounded-full ${i <= value ? (value >= 4 ? "bg-alert" : value >= 3 ? "bg-volt" : "bg-cell") : "bg-ink/10"}`} />
      ))}
    </span>
  );
}

/** Side-view car silhouette for the dark theme (no brand imagery). */
export function CarIllustration({ body = "Berline", className = "" }) {
  const tall = body === "SUV";
  const small = body === "Citadine";
  const roof = body === "Cabriolet" ? "M70 62 L110 50 L150 50 L170 62" : tall
    ? "M55 58 L85 30 L175 30 L205 58" : small ? "M65 58 L95 34 L160 34 L190 58" : "M55 60 L95 34 L170 34 L210 60";
  return (
    <svg viewBox="0 0 260 110" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DFE5EE" /></linearGradient>
        <linearGradient id="cl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style={{ stopColor: "rgb(var(--brand-600))" }} /><stop offset="1" style={{ stopColor: "rgb(var(--charge))" }} /></linearGradient>
      </defs>
      <ellipse cx="130" cy="97" rx="112" ry="5" fill="#0F1729" opacity=".10" />
      <path d={`M20 78 Q22 60 50 58 ${roof.replace("M", "L")} L235 62 Q248 66 246 80 L20 80 Z`} fill="url(#cb)" stroke="#C3CCDA" strokeWidth="1.5" />
      <path d={roof + " Z"} style={{ fill: "rgb(var(--brand-100))" }} />
      <rect x="92" y="70" width="80" height="5" rx="2.5" fill="url(#cl)" />
      <circle cx="70" cy="82" r="14" fill="#1E2638" /><circle cx="70" cy="82" r="5" fill="#CBD4E3" />
      <circle cx="200" cy="82" r="14" fill="#1E2638" /><circle cx="200" cy="82" r="5" fill="#CBD4E3" />
    </svg>
  );
}

/** Product renders drawn per category, glowing on the dark theme. */
export function ProductArt({ category, className = "" }) {
  const id = `pa-${category}`;
  const defs = (
    <defs>
      <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#DCE3EE" /></linearGradient>
      <linearGradient id={`${id}-c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "rgb(var(--brand-500))" }} /><stop offset="1" style={{ stopColor: "rgb(var(--brand-700))" }} /></linearGradient>
      <filter id={`${id}-g`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
    </defs>
  );
  const s = `url(#${id}-s)`, c = `url(#${id}-c)`;
  if (category === "hv_module") {
    return (
      <svg viewBox="0 0 200 120" className={className} aria-hidden="true">{defs}
        <rect x="74" y="36" width="52" height="8" rx="4" fill={c} filter={`url(#${id}-g)`} opacity=".8" />
        <rect x="64" y="26" width="72" height="76" rx="12" fill={s} stroke="#C3CCDA" />
        <rect x="74" y="36" width="52" height="8" rx="4" fill={c} />
        <circle cx="80" cy="20" r="5" fill="#1E2638" /><circle cx="120" cy="20" r="5" fill="#1E2638" />
        <text x="100" y="80" textAnchor="middle" fill="#0F1729" style={{ fontFamily: "var(--font-sans)" }} fontWeight="600" fontSize="15">7,2 V</text>
      </svg>
    );
  }
  if (category === "battery_12v") {
    return (
      <svg viewBox="0 0 200 120" className={className} aria-hidden="true">{defs}
        <rect x="58" y="76" width="84" height="8" rx="4" fill={c} filter={`url(#${id}-g)`} />
        <rect x="42" y="32" width="116" height="70" rx="12" fill={s} stroke="#C3CCDA" />
        <rect x="58" y="22" width="18" height="12" rx="3" fill="#1E2638" /><rect x="124" y="22" width="18" height="12" rx="3" fill="#1E2638" />
        <rect x="58" y="76" width="84" height="8" rx="4" fill={c} />
        <text x="67" y="60" textAnchor="middle" fill="#0F1729" fontSize="15" fontWeight="700">+</text>
        <text x="133" y="60" textAnchor="middle" fill="#0F1729" fontSize="15" fontWeight="700">−</text>
      </svg>
    );
  }
  if (category === "charger" || category === "accessory") {
    return (
      <svg viewBox="0 0 200 120" className={className} aria-hidden="true">{defs}
        <circle cx="100" cy="46" r="16" fill={c} filter={`url(#${id}-g)`} opacity=".7" />
        <rect x="72" y="14" width="56" height="84" rx="16" fill={s} stroke="#C3CCDA" />
        <circle cx="100" cy="46" r="14" fill="none" stroke={c} strokeWidth="5" />
        <path d="M102 38 l-7 10 h5 l-2 7 7-10 h-5z" style={{ fill: "rgb(var(--brand-600))" }} />
        <path d="M100 98 C100 114 142 112 156 104" stroke="#C3CCDA" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  const recond = category === "hv_pack_reconditioned";
  return (
    <svg viewBox="0 0 200 120" className={className} aria-hidden="true">{defs}
      <rect x="26" y="40" width="148" height="46" rx="6" fill={c} filter={`url(#${id}-g)`} opacity=".35" />
      <rect x="16" y="30" width="168" height="66" rx="14" fill={s} stroke="#C3CCDA" />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={26 + i * 15.2} y="40" width="11" height="46" rx="3" fill={recond && (i === 3 || i === 7) ? "#10B981" : c} />
      ))}
    </svg>
  );
}

export function HealthGauge({ score, color }) {
  const r = 54, c = 2 * Math.PI * r;
  return (
    <div className="relative h-40 w-40">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={r} stroke="rgba(15,23,41,.07)" strokeWidth="10" fill="none" />
        <circle cx="70" cy="70" r={r} stroke={color} strokeWidth="10" fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.2,.7,.2,1)", filter: `drop-shadow(0 0 8px ${color})` }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div><div className="num font-display text-4xl font-semibold">{score}</div><div className="text-xs text-ink/50">santé sur 100</div></div>
      </div>
    </div>
  );
}
