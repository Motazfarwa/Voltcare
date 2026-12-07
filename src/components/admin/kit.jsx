import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { SITE_STYLE, siteName, useSiteFilter as useSiteFilterSafe } from "../../context/SiteFilterContext";

export function PageHead({ title, sub, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-ink">{title}</h1>
        {sub && <p className="mt-1 text-[14px] text-ink/55">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className = "", pad = true }) {
  return (
    <section className={`rounded-2xl bg-white shadow-[0_1px_2px_rgba(15,23,41,.04),0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06] ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 px-5 pt-4">
          <h2 className="text-[15px] font-bold tracking-[-0.01em] text-ink">{title}</h2>
          {action}
        </div>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Pill({ cls = "bg-slate-100 text-slate-600", children }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${cls}`}>{children}</span>;
}

export function Avatar({ name = "?", size = 36 }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const hues = [222, 199, 160, 262, 32, 340];
  const h = hues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-bold"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `hsl(${h} 90% 95%)`, color: `hsl(${h} 60% 38%)` }}>
      {initials}
    </span>
  );
}

export function Btn({ variant = "primary", className = "", ...p }) {
  const v = {
    primary: "bg-brand-600 text-white shadow-[0_6px_16px_-6px_rgba(47,91,255,.6)] hover:bg-brand-700",
    ghost: "bg-white text-ink ring-1 ring-ink/[.12] hover:bg-fog",
    soft: "bg-brand-50 text-brand-700 hover:bg-brand-100",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
    danger: "bg-white text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50",
  }[variant];
  return <button {...p} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-semibold transition disabled:opacity-50 ${v} ${className}`} />;
}

export function Field({ label, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-semibold text-ink/70">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = "w-full rounded-xl border-0 bg-white px-3.5 py-2.5 text-[14px] text-ink outline-none ring-1 ring-ink/[.12] transition placeholder:text-ink/35 focus:ring-2 focus:ring-brand-600/50";

export function Modal({ open, onClose, title, children, width = 520 }) {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-ink/30 p-4 backdrop-blur-[3px]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white shadow-[0_30px_80px_-20px_rgba(15,23,41,.45)]"
            style={{ maxWidth: width }}
            initial={{ y: 18, scale: 0.98, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 10, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}>
            <div className="flex items-center justify-between border-b border-ink/[.06] px-6 py-4">
              <h3 className="text-[17px] font-bold">{title}</h3>
              <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-1.5 text-ink/50 hover:bg-fog hover:text-ink"><X size={18} /></button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="inline-flex rounded-xl bg-ink/[.05] p-1">
      {tabs.map(([k, label, n]) => (
        <button key={k} onClick={() => onChange(k)}
          className={`relative rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition ${value === k ? "text-ink" : "text-ink/55 hover:text-ink"}`}>
          {value === k && <motion.span layoutId="tabs-pill" className="absolute inset-0 rounded-lg bg-white shadow-sm ring-1 ring-ink/[.06]" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
          <span className="relative">{label}{n != null && <span className="ml-1.5 text-ink/40">{n}</span>}</span>
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-brand-600" : "bg-ink/15"}`}>
      <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 35 }}
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${checked ? "right-0.5" : "left-0.5"}`} />
    </button>
  );
}

export function Spark({ data = [], color = "#2F5BFF", w = 96, h = 32 }) {
  if (!data.length) return null;
  const max = Math.max(...data, 1);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 2 - (v / max) * (h - 4)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} className="overflow-visible">
      <defs><linearGradient id={`sp${color.slice(1)}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".22" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill={`url(#sp${color.slice(1)})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="grid place-items-center px-6 py-14 text-center">
      {Icon && <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon size={22} /></span>}
      <p className="mt-3 font-semibold">{title}</p>
      {children && <p className="mt-1 max-w-sm text-[14px] text-ink/55">{children}</p>}
    </div>
  );
}

export function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-64 animate-pulse rounded-lg bg-ink/[.06]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-ink/[.05]" />)}</div>
      <div className="h-72 animate-pulse rounded-2xl bg-ink/[.05]" />
    </div>
  );
}

export const CHART = { blue: "#2F5BFF", sky: "#0EA5E9", green: "#10B981", amber: "#F59E0B", rose: "#F43F5E", violet: "#8B5CF6", slate: "#94A3B8" };
export const PALETTE = [CHART.blue, CHART.sky, CHART.green, CHART.amber, CHART.violet, CHART.rose, CHART.slate];

export function ChartTip({ active, payload, label, fmt = (v) => v }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-white px-3 py-2 text-[12px] shadow-lg ring-1 ring-ink/[.08]">
      {label && <div className="mb-1 font-semibold text-ink/60">{label}</div>}
      {payload.map((p) => (
        <div key={p.dataKey || p.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload?.fill }} />
          <span className="text-ink/60">{p.name}</span>
          <span className="ml-auto pl-3 font-bold tabular-nums">{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

/** Small tag showing which website a client / order / call came through. */
export function SiteBadge({ site }) {
  const { sites } = useSiteFilterSafe();
  if (!site) return null;
  const st = SITE_STYLE[site] || { dot: "#94A3B8", cls: "bg-slate-100 text-slate-600" };
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${st.cls}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.dot }} />{siteName(sites, site)}
    </span>
  );
}
