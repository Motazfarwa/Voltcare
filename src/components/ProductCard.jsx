import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Plus } from "lucide-react";
import { useCart } from "../context/CartContext";
import { CATEGORY, eur } from "../lib/format";
import { ProductArt } from "./ui";

/** Product card with a subtle 3D tilt toward the pointer. */
export default function ProductCard({ p }) {
  const { add } = useCart();
  const ref = useRef(null);
  const mx = useMotionValue(0.5), my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 150, damping: 15 });
  const ry = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 150, damping: 15 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width); my.set((e.clientY - r.top) / r.height);
  };
  return (
    <motion.article ref={ref} onMouseMove={onMove} onMouseLeave={() => { mx.set(0.5); my.set(0.5); }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className="group flex h-full flex-col rounded-panel bg-surface p-2 shadow-soft ring-1 ring-ink/[.06] transition-shadow duration-500 hover:shadow-lift">
      <Link to={`/boutique/${p.slug}`} className="relative block overflow-hidden rounded-[22px] bg-fog px-10 py-10" tabIndex={-1} aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgb(var(--brand-600)/.14),transparent_60%)] opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
        <ProductArt category={p.category} className="relative mx-auto h-32 w-full transition-transform duration-500 group-hover:scale-[1.06]" />
        {p.stock <= 3 && p.stock > 0 && <span className="absolute left-4 top-4 rounded-full bg-volt/15 px-3 py-1 text-[12px] font-semibold text-volt ring-1 ring-volt/30">Plus que {p.stock} en stock</span>}
      </Link>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
        <p className="text-[13px] text-ink/45">{CATEGORY[p.category]}</p>
        <h3 className="mt-1.5 font-sans text-[18px] font-bold leading-snug tracking-[-0.01em]">
          <Link to={`/boutique/${p.slug}`} className="transition-colors hover:text-brand-600">{p.name}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-ink/55">{p.short_description}</p>
        {p.warranty_months > 0 && <p className="mt-2 text-[13px] font-semibold text-cell">Garantie {p.warranty_months} mois</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <p className="num font-display text-[20px] font-semibold">
            {eur(p.price)}
            {p.compare_at_price > p.price && p.category?.startsWith("hv_pack") && <span className="block font-sans text-[12px] font-normal text-ink/50">Neuve constructeur : {eur(p.compare_at_price)}</span>}
          </p>
          <button disabled={p.stock < 1} onClick={() => add(p)} aria-label="Ajouter au panier"
            className="btn-primary h-11 gap-1.5 px-4 py-0 text-[14px]">{p.stock < 1 ? "Épuisé" : <><Plus size={16} />Ajouter</>}</button>
        </div>
      </div>
    </motion.article>
  );
}
