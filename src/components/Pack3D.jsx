import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

/**
 * Isometric battery pack (28 modules) drawn with CSS 3D transforms.
 *  mode="hero"  : energy pulses through the cells, weak cells blink amber then get repaired, in a loop.
 *                 The pack tilts toward the pointer.
 *  mode="story" : `stage` 0..3 driven by scroll -> 0 scan, 1 weak cells found, 2 replaced, 3 balanced.
 */
const COLS = 7, ROWS = 4;
export const WEAK = [9, 17, 22];
const VOLTS = Array.from({ length: 28 }, (_, i) => (WEAK.includes(i) ? [7.21, 7.04, 7.17][WEAK.indexOf(i)] : 7.86 + ((i * 37) % 11) / 100));
const fmt = (v) => v.toFixed(2).replace(".", ",");

const FACE = {
  idle: "linear-gradient(135deg,#FFFFFF,#E8EDF5)",
  ok: "linear-gradient(135deg,#4F8BFF,#2F5BFF 55%,#1E40D6)",
  weak: "linear-gradient(135deg,#FFD27A,#F59E0B)",
  fresh: "linear-gradient(135deg,#5EEAD4,#10B981)",
};

function Cell({ i, state, energyDelay, label }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="relative rounded-[10px]"
      style={{ transformStyle: "preserve-3d" }}
      animate={{ z: state === "lift" ? 70 : 0, opacity: state === "lift" ? 0 : 1 }}
      transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
      <div
        className="relative h-full w-full rounded-[10px]"
        style={{
          background: FACE[state === "lift" ? "weak" : state] || FACE.ok,
          boxShadow: "0 1px 0 rgba(255,255,255,.55) inset, 0 6px 0 #C7D0E0, 0 16px 24px rgba(15,23,41,.18)",
          animation: state === "ok" && !reduce && energyDelay != null ? `energy 2.6s ease-in-out ${energyDelay}s infinite` : state === "weak" && !reduce ? "weakpulse 1s ease-in-out infinite" : "none",
          transition: "background .6s ease",
        }}>
        {label && (
          <span className="num absolute inset-0 grid place-items-center text-[12px] font-bold" style={{ color: state === "idle" ? "rgba(15,23,41,.28)" : state === "ok" ? "#FFFFFF" : "#0F1729" }}>
            {label}
          </span>
        )}
      </div>
    </motion.div>
  );
}

export default function Pack3D({ mode = "hero", stage = 0, className = "" }) {
  const reduce = useReducedMotion();
  const [cycle, setCycle] = useState(0); // hero loop: 0 healthy flow, 1 weak detected, 2 repaired
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rz = useSpring(useTransform(mx, [-1, 1], [-41, -29]), { stiffness: 60, damping: 18 });
  const rx = useSpring(useTransform(my, [-1, 1], [60, 50]), { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (mode !== "hero" || reduce) return;
    const seq = [[1, 2600], [2, 2400], [0, 2800]];
    let k = 0, t;
    const next = () => { const [c, d] = seq[k % 3]; setCycle(c); k += 1; t = setTimeout(next, d); };
    t = setTimeout(next, 1800);
    return () => clearTimeout(t);
  }, [mode, reduce]);

  useEffect(() => {
    if (mode !== "hero") return;
    const on = (e) => { mx.set((e.clientX / window.innerWidth) * 2 - 1); my.set((e.clientY / window.innerHeight) * 2 - 1); };
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, [mode, mx, my]);

  const stateOf = (i) => {
    const weak = WEAK.includes(i);
    if (mode === "hero") {
      if (!weak) return "ok";
      return cycle === 1 ? "weak" : cycle === 2 ? "fresh" : "ok";
    }
    if (stage === 0) return "idle";
    if (stage === 1) return weak ? "weak" : "ok";
    if (stage === 2) return weak ? "fresh" : "ok";
    return "ok";
  };

  return (
    <div className={`relative ${className}`} style={{ perspective: 1600 }}>
      {/* glow under the pack */}
      <div className="absolute left-1/2 top-1/2 h-[60%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/20 blur-[90px]" />
      <motion.div
        className="relative mx-auto aspect-[7/4.4] w-full max-w-[640px]"
        style={{ rotateX: mode === "hero" ? rx : 55, rotateZ: mode === "hero" ? rz : -35, transformStyle: "preserve-3d" }}>
        {/* tray */}
        <div className="absolute -inset-5 rounded-[30px] bg-gradient-to-br from-white to-[#E9EEF6] ring-1 ring-ink/10"
          style={{ boxShadow: "0 14px 0 #CBD4E3, 0 40px 70px -20px rgba(15,23,41,.35)" }} />
        <div className="relative grid h-full grid-cols-7 grid-rows-4 gap-2.5" style={{ transformStyle: "preserve-3d" }}>
          {Array.from({ length: COLS * ROWS }).map((_, i) => {
            const st = stateOf(i);
            const showV = mode === "story" && stage >= 1;
            return (
              <Cell key={i} i={i} state={st}
                energyDelay={mode === "hero" || stage === 3 ? (i % COLS) * 0.14 + Math.floor(i / COLS) * 0.05 : null}
                label={mode === "story" ? (showV ? fmt(st === "fresh" ? 7.9 : VOLTS[i]) : "–,––") : null} />
            );
          })}
          {/* scan line for stage 0 */}
          {mode === "story" && stage === 0 && !reduce && (
            <motion.div className="pointer-events-none absolute -inset-y-3 w-1 rounded-full bg-charge"
              style={{ boxShadow: "0 0 24px 6px rgba(14,165,233,.6)" }}
              animate={{ left: ["0%", "100%"] }} transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }} />
          )}
        </div>
      </motion.div>

      {/* floating readouts (hero) */}
      {mode === "hero" && (
        <AnimatePresence mode="popLayout">
          <motion.div key={cycle} initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5 }}
            className="glass absolute bottom-[6%] left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full px-5 py-2.5 text-[14px] font-semibold shadow-lift">
            <span className={`h-2.5 w-2.5 rounded-full ${cycle === 1 ? "bg-volt" : cycle === 2 ? "bg-cell" : "bg-charge"}`}
              style={{ boxShadow: `0 0 12px ${cycle === 1 ? "#F59E0B" : cycle === 2 ? "#10B981" : "#0EA5E9"}` }} />
            {cycle === 1 ? "3 modules faibles détectés sur 28" : cycle === 2 ? "Modules remplacés, pack équilibré" : "28 modules mesurés un par un"}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
