/* Home-page sections shared by Ampère and Cellia (they take each site's colours). */
import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Counter, Words } from "../components/motion";
import { CarArt, Sparks } from "./media";

const EASE = [0.2, 0.7, 0.2, 1];

/** "Repair, reconditioned or new?": bars grow to each price, a car drives along as you scroll. */
export function PriceCompare({ from = {}, dark = false }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const carX = useTransform(scrollYProgress, [0, 1], ["-30%", "110%"]);
  const rows = [
    { label: "Réparer (modules usés seulement)", price: 400, note: "La moins chère", to: "/services", hint: "dès" },
    { label: "Batterie reconditionnée", price: from.hv_pack_reconditioned || 990, note: "Garantie 24 mois", to: "/boutique?category=hv_pack_reconditioned", hint: "dès" },
    { label: "Batterie neuve", price: from.hv_pack_new || 2190, note: "Neuve d'origine", to: "/boutique?category=hv_pack_new", hint: "dès" },
  ];
  const max = Math.max(...rows.map((r) => r.price));
  const txt = dark ? "text-white" : "text-ink";
  const sub = dark ? "text-white/65" : "text-ink/60";
  return (
    <section ref={ref} className={`relative overflow-hidden py-24 ${dark ? "bg-brand-800" : "bg-brand-50"}`}>
      {dark && <Sparks count={16} />}
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <p className={`font-semibold ${dark ? "text-[#FFC400]" : "text-brand-600"}`}>Batterie hybride fatiguée ?</p>
          <Words as="h2" text="Réparer, reconditionner ou remplacer ?" className={`mt-3 text-[34px] leading-[1.08] sm:text-[46px] ${txt}`} />
          <p className={`mt-4 text-[17px] leading-relaxed ${sub}`}>Trois solutions, trois budgets. Le diagnostic gratuit vous dit laquelle convient à votre voiture.</p>
          <Link to="/diagnostic" className="btn-primary mt-8">Faire le diagnostic gratuit <ArrowRight size={17} /></Link>
        </div>
        <div className="space-y-5">
          {rows.map((r, i) => (
            <Link key={r.label} to={r.to} className={`group block rounded-[22px] p-5 transition hover:-translate-y-1 ${dark ? "bg-white/[.06] ring-1 ring-white/10 hover:bg-white/10" : "bg-white shadow-soft ring-1 ring-ink/[.05] hover:shadow-lift"}`}>
              <div className="flex items-baseline justify-between gap-4">
                <span className={`text-[16.5px] font-semibold ${txt}`}>{r.label}</span>
                <span className={`text-[14px] ${sub}`}>{r.hint} <b className={`text-[24px] ${dark ? "text-[#FFC400]" : "text-brand-700"}`}><Counter to={r.price} suffix=" €" duration={1.4 + i * .3} /></b></span>
              </div>
              <div className={`mt-3 h-3.5 overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-brand-50"}`}>
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${(r.price / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.4 + i * .3, ease: EASE, delay: .2 }}
                  className={`h-full rounded-full ${i === 0 ? "bg-[linear-gradient(90deg,#2FE0A0,#14B886)]" : dark ? "bg-[linear-gradient(90deg,#FFD84D,#FFC400)]" : "bg-[linear-gradient(90deg,rgb(var(--brand-500)),rgb(var(--brand-700)))]"}`} />
              </div>
              <p className={`mt-2 flex items-center justify-between text-[13.5px] ${sub}`}>{r.note}<ArrowRight size={15} className="opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" /></p>
            </Link>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="relative mt-16 h-28">
        <div className={`absolute inset-x-0 bottom-8 h-[3px] ${dark ? "bg-white/15" : "bg-brand-600/15"}`} />
        <motion.div style={{ x: carX }} className="absolute bottom-3 left-0 w-[260px]"><CarArt dark={dark} drive={false} /></motion.div>
      </div>
    </section>
  );
}
