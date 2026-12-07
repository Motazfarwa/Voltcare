/* Pictures, illustrations and small animations shared by the Ampère and Cellia websites. */
import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/* ------------------------------------------------------------------ photo with fade-in and fallback art */
export function Photo({ src, alt = "", art = "car", className = "", imgClassName = "", zoom = false, tone = "brand", children }) {
  const [state, setState] = useState("loading"); // loading | ok | error
  const ref = useRef(null);
  useEffect(() => {
    setState("loading");
    const img = ref.current;
    if (img && img.complete && img.src) setState(img.naturalWidth ? "ok" : "error");
    // the drawing shows while the photo loads; a slow photo still fades in when it arrives
  }, [src]);
  const pos = /(^|\s)(absolute|fixed)(\s|$)/.test(className) ? "" : "relative"; // "relative" would beat "absolute"
  return (
    <div className={`${pos} overflow-hidden ${className}`}>
      <FallbackArt art={art} tone={tone} visible={state !== "ok"} />
      {state !== "error" && (
        <img ref={ref} src={src} alt={alt} loading="lazy" decoding="async"
          onLoad={() => setState("ok")} onError={() => setState("error")}
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1200ms] ease-out ${state === "ok" ? "opacity-100" : "opacity-0"} ${zoom ? "animate-kenburns" : ""} ${imgClassName}`} />
      )}
      {children}
    </div>
  );
}

function FallbackArt({ art, tone, visible }) {
  const bg = tone === "dark"
    ? "bg-[radial-gradient(120%_120%_at_80%_0%,rgb(var(--brand-500))_0%,rgb(var(--brand-700))_55%,rgb(var(--brand-900))_100%)]"
    : "bg-[radial-gradient(120%_120%_at_80%_0%,rgb(var(--brand-100))_0%,rgb(var(--brand-50))_60%,rgb(var(--fog))_100%)]";
  const Art = { car: CarArt, battery: BatteryArt, charge: ChargeArt, workshop: WorkshopArt }[art] || CarArt;
  return (
    <div aria-hidden="true" className={`absolute inset-0 grid place-items-center transition-opacity duration-700 ${bg} ${visible ? "opacity-100" : "opacity-0"}`}>
      <div className="absolute inset-0 opacity-[.35] [background-image:radial-gradient(rgb(var(--brand-600)/.25)_1px,transparent_1px)] [background-size:18px_18px]" />
      <Art className="relative max-h-[74%] w-[78%] max-w-[560px]" dark={tone === "dark"} />
    </div>
  );
}

/* ------------------------------------------------------------------ illustrations (animated SVG) */
/** Side view of a hybrid car: wheels turn, the battery pack lights up cell by cell, energy flows to the motor. */
export function CarArt({ className = "", dark = false, body, drive = true, ...rest }) {
  const paint = body || (dark ? "#FFFFFF" : "rgb(var(--brand-600))");
  const glass = dark ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.75)";
  const line = dark ? "rgba(255,255,255,.5)" : "rgb(var(--brand-800))";
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 640 280" className={className} role="img" aria-label="Voiture hybride et sa batterie" {...rest}>
      <defs>
        <linearGradient id={`cb${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: paint }} stopOpacity="1" />
          <stop offset="1" style={{ stopColor: paint }} stopOpacity=".82" />
        </linearGradient>
        <radialGradient id={`cg${uid}`}><stop offset="0" stopColor="#FFD84D" stopOpacity=".9" /><stop offset="1" stopColor="#FFD84D" stopOpacity="0" /></radialGradient>
      </defs>
      {/* road */}
      <g opacity=".5">
        <rect x="0" y="246" width="640" height="3" rx="1.5" style={{ fill: line }} opacity=".35" />
        <g className={drive ? "animate-road" : ""}>
          {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 70} y="262" width="36" height="4" rx="2" style={{ fill: line }} opacity=".3" />)}
        </g>
      </g>
      {/* shadow */}
      <ellipse cx="320" cy="244" rx="250" ry="12" fill="#000" opacity=".12" />
      {/* body */}
      <path d="M78 206c-8 0-14-6-14-14v-26c0-12 7-22 18-26l70-22 64-52c12-10 27-15 43-15h138c18 0 35 7 48 19l62 58 58 10c17 3 29 17 29 34v30c0 8-6 14-14 14H78z" fill={`url(#cb${uid})`} />
      <path d="M232 76c9-8 21-12 33-12h66v58H178z" style={{ fill: glass }} />
      <path d="M346 64h46c13 0 26 5 36 14l46 44H346z" style={{ fill: glass }} />
      <path d="M78 168h500" stroke={dark ? "rgba(255,255,255,.25)" : "rgba(255,255,255,.35)"} strokeWidth="3" />
      <rect x="560" y="150" width="30" height="10" rx="5" fill="#FFD84D" />
      <rect x="68" y="152" width="18" height="10" rx="5" fill="#FF6B5A" />
      {/* battery pack (cut-away) */}
      <g>
        <rect x="236" y="176" width="176" height="34" rx="8" style={{ fill: dark ? "rgb(var(--brand-900))" : "#0E1628" }} />
        {Array.from({ length: 10 }).map((_, i) => (
          <rect key={i} x={244 + i * 16.4} y="183" width="11" height="20" rx="3" fill="#2FE0A0" className="animate-cell" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
        <ellipse cx="324" cy="193" rx="120" ry="40" fill={`url(#cg${uid})`} opacity=".35" className="animate-pulse" />
      </g>
      {/* energy flow to the front motor */}
      <path d="M412 193 C 450 193, 470 200, 492 214" fill="none" stroke="#FFD84D" strokeWidth="4" strokeLinecap="round" strokeDasharray="6 10" className="animate-flow" />
      {/* wheels */}
      {[160, 492].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="212" r="36" fill="#121826" />
          <circle cx={cx} cy="212" r="22" fill={dark ? "#E6EAF2" : "#D9DEE8"} />
          <g className={drive ? "animate-wheel" : ""} style={{ transformOrigin: `${cx}px 212px` }}>
            {[0, 72, 144, 216, 288].map((a) => <rect key={a} x={cx - 2.5} y="193" width="5" height="17" rx="2.5" fill="#8A93A6" transform={`rotate(${a} ${cx} 212)`} />)}
          </g>
          <circle cx={cx} cy="212" r="5" fill="#121826" />
        </g>
      ))}
    </svg>
  );
}

/** Big battery: charge bars fill one after the other, a bolt pulses. */
export function BatteryArt({ className = "", dark = false }) {
  const shell = dark ? "#FFFFFF" : "rgb(var(--brand-600))";
  return (
    <svg viewBox="0 0 420 260" className={className} role="img" aria-label="Batterie">
      <ellipse cx="210" cy="238" rx="150" ry="10" fill="#000" opacity=".12" />
      <rect x="98" y="30" width="44" height="20" rx="6" style={{ fill: shell }} />
      <rect x="278" y="30" width="44" height="20" rx="6" style={{ fill: shell }} />
      <rect x="50" y="46" width="320" height="186" rx="26" style={{ fill: shell }} />
      <rect x="66" y="62" width="288" height="154" rx="16" style={{ fill: dark ? "rgb(var(--brand-800))" : "#0E1628" }} />
      {Array.from({ length: 5 }).map((_, i) => (
        <rect key={i} x={82 + i * 54} y="80" width="42" height="118" rx="9" fill="#2FE0A0" className="animate-cell" style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
      <path d="M222 92 182 148h30l-10 42 42-58h-30z" fill="#FFD84D" className="animate-bolt" />
      <text x="112" y="44" style={{ fill: dark ? "rgb(var(--brand-700))" : "#fff" }} fontSize="18" fontWeight="800">+</text>
      <text x="294" y="44" style={{ fill: dark ? "rgb(var(--brand-700))" : "#fff" }} fontSize="18" fontWeight="800">−</text>
    </svg>
  );
}

/** Charging station plugged into a car; dots run along the cable. */
export function ChargeArt({ className = "", dark = false }) {
  return (
    <svg viewBox="0 0 640 280" className={className} role="img" aria-label="Voiture électrique en charge">
      <rect x="40" y="70" width="70" height="176" rx="14" style={{ fill: dark ? "#FFFFFF" : "rgb(var(--brand-600))" }} />
      <rect x="54" y="88" width="42" height="40" rx="8" fill="#0E1628" />
      <rect x="62" y="100" width="26" height="16" rx="3" fill="#2FE0A0" className="animate-cell" />
      <path d="M110 150 C 170 150, 170 230, 230 210" fill="none" stroke="#0E1628" strokeWidth="9" strokeLinecap="round" />
      <path d="M110 150 C 170 150, 170 230, 230 210" fill="none" stroke="#FFD84D" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 12" className="animate-flow" />
      <CarArt drive={false} dark={dark} x="150" y="10" width="480" height="260" />
    </svg>
  );
}

/** A car lifted on a workshop ramp. */
export function WorkshopArt({ className = "", dark = false }) {
  const c = dark ? "rgba(255,255,255,.7)" : "rgb(var(--brand-800))";
  return (
    <svg viewBox="0 0 640 300" className={className} role="img" aria-label="Voiture sur un pont élévateur">
      <rect x="90" y="40" width="16" height="230" rx="5" style={{ fill: c }} opacity=".7" />
      <rect x="534" y="40" width="16" height="230" rx="5" style={{ fill: c }} opacity=".7" />
      <rect x="70" y="268" width="500" height="8" rx="4" style={{ fill: c }} opacity=".5" />
      <motion.g initial={{ y: 40 }} animate={{ y: [40, 0, 0, 40] }} transition={{ duration: 7, repeat: Infinity, times: [0, .3, .8, 1], ease: "easeInOut" }}>
        <rect x="106" y="226" width="428" height="10" rx="5" style={{ fill: c }} />
        <CarArt drive={false} dark={dark} x="70" y="-40" width="500" height="270" />
      </motion.g>
    </svg>
  );
}

/* ------------------------------------------------------------------ motion helpers */
/** Image layer that moves slower than the page (parallax). */
export function Parallax({ children, amount = 60, className = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-amount, amount]);
  return <div ref={ref} className={`overflow-hidden ${/\b(absolute|fixed)\b/.test(className) ? "" : "relative "}${className}`}><motion.div style={{ y }} className="absolute inset-[-80px_0]">{children}</motion.div></div>;
}

/** Endless horizontal band of items. */
export function Marquee({ children, speed = 40, className = "" }) {
  return (
    <div className={`group relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] ${className}`}>
      {[0, 1].map((k) => (
        <div key={k} aria-hidden={k === 1} className="flex shrink-0 animate-marquee items-center gap-10 pr-10 group-hover:[animation-play-state:paused]" style={{ animationDuration: `${speed}s` }}>
          {children}
        </div>
      ))}
    </div>
  );
}

/** Container whose children appear one after the other when scrolled into view. */
export const stagger = {
  parent: { hidden: {}, show: { transition: { staggerChildren: 0.1 } } },
  child: { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] } } },
};
export function Stagger({ children, className = "", as = "div" }) {
  const M = motion[as];
  return <M className={className} variants={stagger.parent} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-8% 0px" }}>{children}</M>;
}
export function Item({ children, className = "", as = "div", ...rest }) {
  const M = motion[as];
  return <M className={className} variants={stagger.child} {...rest}>{children}</M>;
}

/** Accordion item with a smooth height animation. */
export function FaqItem({ q, a, open, onToggle }) {
  return (
    <div className="py-1">
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-center justify-between gap-4 py-4 text-left text-[17px] font-semibold">
        {q}
        <motion.span animate={{ rotate: open ? 45 : 0 }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-[20px] leading-none text-brand-600">+</motion.span>
      </button>
      <motion.div initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }} className="overflow-hidden">
        <p className="pb-5 pr-10 text-[15.5px] leading-relaxed text-ink/65">{a}</p>
      </motion.div>
    </div>
  );
}

/** Little energy sparks rising in the background. */
export function Sparks({ count = 18, color = "#FFC400", className = "" }) {
  const dots = useState(() => Array.from({ length: count }, (_, i) => ({
    left: Math.random() * 100, size: 3 + Math.random() * 5, delay: Math.random() * 6, dur: 5 + Math.random() * 6, key: i,
  })))[0];
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {dots.map((d) => (
        <span key={d.key} className="animate-rise absolute bottom-[-10px] rounded-full"
          style={{ left: `${d.left}%`, width: d.size, height: d.size, background: color, boxShadow: `0 0 ${d.size * 3}px ${color}`, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }} />
      ))}
    </div>
  );
}

/** Card that tilts toward the pointer. */
export function Tilt({ children, className = "", max = 8 }) {
  const ref = useRef(null);
  const [t, setT] = useState({ x: 0, y: 0 });
  const reduce = useReducedMotion();
  const move = (e) => {
    if (reduce) return;
    const r = ref.current.getBoundingClientRect();
    setT({ x: ((e.clientY - r.top) / r.height - .5) * -max, y: ((e.clientX - r.left) / r.width - .5) * max });
  };
  return (
    <motion.div ref={ref} onMouseMove={move} onMouseLeave={() => setT({ x: 0, y: 0 })} animate={{ rotateX: t.x, rotateY: t.y }}
      transition={{ type: "spring", stiffness: 160, damping: 16 }} style={{ transformPerspective: 1000 }} className={className}>
      {children}
    </motion.div>
  );
}
