import { Zap } from "lucide-react";

export function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2 text-xl font-extrabold">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-700 to-brand-500 text-white">
        <Zap size={18} fill="currentColor" />
      </span>
      <span className={light ? "text-white" : "text-ink"}>
        Volt<span className="text-brand-500">Care</span>
      </span>
    </span>
  );
}

export function PageHeader({ chip, title, highlight, subtitle, children }) {
  return (
    <section className="border-b border-slate-200 bg-gradient-to-b from-white to-slate-50">
      <div className="container-x py-14 text-center animate-fade-up">
        {chip && <span className="chip">{chip}</span>}
        <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold sm:text-5xl">
          {title} {highlight && <span className="text-gradient">{highlight}</span>}
        </h1>
        {subtitle && <p className="mx-auto mt-4 max-w-2xl text-slate-600">{subtitle}</p>}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  );
}

export function Spinner({ label = "Chargement…" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      {label}
    </div>
  );
}

export function ErrorBox({ error }) {
  if (!error) return null;
  return <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error.message || String(error)}</div>;
}

export function Severity({ value }) {
  return (
    <span className="inline-flex gap-0.5" title={`Gravité ${value}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-2 w-4 rounded-full ${i <= value ? (value >= 4 ? "bg-rose-500" : value >= 3 ? "bg-amber-500" : "bg-brand-500") : "bg-slate-200"}`} />
      ))}
    </span>
  );
}

/** Generic side-view car silhouette, tinted per body type (no brand imagery). */
export function CarIllustration({ body = "Berline", className = "" }) {
  const tall = ["SUV"].includes(body);
  const small = ["Citadine"].includes(body);
  const roof = body === "Cabriolet" ? "M70 62 L110 50 L150 50 L170 62" : tall
    ? "M55 58 L85 30 L175 30 L205 58" : small ? "M65 58 L95 34 L160 34 L190 58" : "M55 60 L95 34 L170 34 L210 60";
  return (
    <svg viewBox="0 0 260 110" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="carg" x1="0" x2="1">
          <stop offset="0" stopColor="#0e6a8f" />
          <stop offset="1" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <ellipse cx="130" cy="96" rx="110" ry="6" fill="#0b1220" opacity=".08" />
      <path d={`M20 78 Q22 60 50 58 ${roof.replace("M", "L")} L235 62 Q248 66 246 80 L20 80 Z`} fill="url(#carg)" opacity=".92" />
      <path d={roof + " Z"} fill="#e2f6f1" opacity=".9" />
      <circle cx="70" cy="82" r="15" fill="#0b1220" /><circle cx="70" cy="82" r="6" fill="#cbd5e1" />
      <circle cx="200" cy="82" r="15" fill="#0b1220" /><circle cx="200" cy="82" r="6" fill="#cbd5e1" />
      <path d="M126 66 l-6 10 h6 l-3 9 10-13 h-6 l3-6z" fill="#fff" />
    </svg>
  );
}

export function HealthGauge({ score, color }) {
  const r = 54, c = 2 * Math.PI * r;
  return (
    <div className="relative h-40 w-40">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={r} stroke="#e2e8f0" strokeWidth="12" fill="none" />
        <circle cx="70" cy="70" r={r} stroke={color} strokeWidth="12" fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div><div className="text-4xl font-extrabold">{score}</div><div className="text-xs text-slate-500">/ 100 santé</div></div>
      </div>
    </div>
  );
}
