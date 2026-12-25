import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export const EASE = [0.2, 0.7, 0.2, 1];

/** Fade + rise when the element enters the viewport. */
export function Reveal({ children, delay = 0, y = 24, className = "", as = "div" }) {
  const M = motion[as];
  const reduce = useReducedMotion();
  return (
    <M className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}>
      {children}
    </M>
  );
}

/** Headline whose words slide up from a mask, one after the other. */
export function Words({ text, className = "", delay = 0, stagger = 0.06, as = "h1" }) {
  const M = motion[as];
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <M className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden="true">
          <motion.span className="inline-block"
            initial={reduce ? false : { y: "110%" }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * stagger }}>
            {w}{i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </M>
  );
}

/** Number that counts up when visible. */
export function Counter({ to, prefix = "", suffix = "", duration = 1.6, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  // La vraie valeur est affichée d'emblée (Google, captures, animations coupées) ; l'animation n'est qu'un bonus.
  const [v, setV] = useState(to);
  useEffect(() => {
    if (!inView || reduce) { setV(to); return; }
    const c = animate(0, to, { duration, ease: EASE, onUpdate: (x) => setV(Math.round(x)), onComplete: () => setV(to) });
    return () => { c.stop(); setV(to); };
  }, [inView, reduce, to, duration]);
  return <span ref={ref} className={`num ${className}`}>{prefix}{v.toLocaleString("fr-FR")}{suffix}</span>;
}

/** Card with a soft light that follows the pointer. */
export function Spotlight({ children, className = "", color = "rgb(var(--brand-600) / .10)" }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <div ref={ref} onMouseMove={onMove}
      className={`group relative overflow-hidden ${className}`}
      style={{ "--x": "50%", "--y": "0%" }}>
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `radial-gradient(420px circle at var(--x) var(--y), ${color}, transparent 60%)` }} />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Button that leans toward the pointer. */
export function Magnetic({ children, strength = 0.25 }) {
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const ref = useRef(null);
  return (
    <motion.span ref={ref} style={{ x, y, display: "inline-block" }}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.span>
  );
}
