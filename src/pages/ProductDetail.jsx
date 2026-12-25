import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Minus, Plus, Recycle, ShieldCheck, ShoppingBag, Truck, Wrench } from "lucide-react";
import { api } from "../lib/api";
import { useFetch } from "../lib/useFetch";
import { CATEGORY, eur, years } from "../lib/format";
import { useCart } from "../context/CartContext";
import { useVehicle } from "../context/VehicleContext";
import { ErrorBox, ProductArt, Spinner } from "../components/ui";
import ProductCard from "../components/ProductCard";
import { PHOTOS } from "../site/photos";
import { Photo, Tilt } from "../site/media";

const EASE = [0.2, 0.7, 0.2, 1];
const SCENE = {
  battery_12v: [PHOTOS.battery12v, "battery"], hv_pack_reconditioned: [PHOTOS.hybridBadge, "car"], hv_pack_new: [PHOTOS.engineBay, "battery"],
  hv_module: [PHOTOS.evEngine, "charge"], charger: [PHOTOS.evCharging, "charge"], accessory: [PHOTOS.batteryBench, "battery"],
};

function Gallery({ p }) {
  const [view, setView] = useState(0);
  const [photo, art] = SCENE[p.category] || [PHOTOS.batteryBench, "battery"];
  const views = ["Produit", "En situation", "Atelier"];
  return (
    <div className="lg:sticky lg:top-[calc(var(--header-h)+24px)]">
      <Tilt max={6}>
        <div className="relative aspect-square overflow-hidden rounded-panel bg-surface shadow-lift ring-1 ring-ink/[.06]">
          <AnimatePresence mode="wait">
            <motion.div key={view} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .97 }} transition={{ duration: .5, ease: EASE }} className="absolute inset-0">
              {view === 0 ? (
                <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_50%_60%,rgb(var(--brand-600)/.14),transparent_65%)] p-14">
                  <div aria-hidden="true" className="animate-spin-slow absolute h-[70%] w-[70%] rounded-full bg-[conic-gradient(from_0deg,transparent,rgb(var(--brand-600)/.18),transparent_40%)]" />
                  <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="relative w-full">
                    <ProductArt category={p.category} className="h-full w-full" />
                  </motion.div>
                </div>
              ) : (
                <Photo src={view === 1 ? photo : PHOTOS.lift} alt={p.name} art={view === 1 ? art : "workshop"} zoom className="h-full w-full" />
              )}
            </motion.div>
          </AnimatePresence>
           {p.compare_at_price > p.price && p.category?.startsWith("hv_pack") && (
            <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: -8 }} transition={{ type: "spring", delay: .5 }}
              className="absolute left-5 top-5 grid h-20 w-20 place-items-center rounded-full bg-[#FFC400] text-center text-[20px] font-extrabold leading-none text-[#0E1628] shadow-lift">
              <span>−{Math.round((1 - p.price / p.compare_at_price) * 100)}%<span className="block text-[10px] font-bold">vs neuve</span></span>
            </motion.span>
          )}
        </div>
      </Tilt>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {views.map((v, i) => (
          <button key={v} onClick={() => setView(i)} className={`relative rounded-2xl px-3 py-3 text-[14px] font-semibold transition ${view === i ? "text-white" : "bg-surface text-ink/65 ring-1 ring-ink/[.08] hover:text-ink"}`}>
            {view === i && <motion.span layoutId="pd-view" className="absolute inset-0 rounded-2xl bg-brand-600" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative">{v}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AddButton({ p, qty }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const click = () => { add(p, qty); setAdded(true); setTimeout(() => setAdded(false), 1800); };
  return (
    <motion.button whileTap={{ scale: .96 }} disabled={p.stock < 1} onClick={click} className="btn-primary relative h-14 flex-1 overflow-hidden text-[16px]">
      <AnimatePresence mode="wait" initial={false}>
        {added ? (
          <motion.span key="ok" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} className="flex items-center gap-2"><Check size={19} strokeWidth={3} /> Ajouté au panier</motion.span>
        ) : (
          <motion.span key="add" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} className="flex items-center gap-2"><ShoppingBag size={18} /> {p.stock < 1 ? "Épuisé" : "Ajouter au panier"}</motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function InfoTabs({ p }) {
  const [tab, setTab] = useState("desc");
  const tabs = [["desc", "Description"], ["spec", "Caractéristiques"], ["fit", `Compatibilité (${p.compatible_models.length})`]];
  return (
    <div className="mt-16">
      <div className="flex gap-6 border-b border-ink/10" role="tablist">
        {tabs.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`relative pb-3 text-[16px] font-semibold transition-colors ${tab === k ? "text-ink" : "text-ink/45 hover:text-ink/75"}`}>
            {l}
            {tab === k && <motion.span layoutId="pd-tab" className="absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-brand-600" />}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .3 }} className="pt-8">
          {tab === "desc" && <p className="max-w-3xl whitespace-pre-line text-[16px] leading-relaxed text-ink/75">{p.description || p.short_description}</p>}
          {tab === "spec" && (
            <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
              {[["Capacité", p.capacity], ["Tension", p.voltage], ["Garantie", `${p.warranty_months} mois`], ["Référence", p.sku], ["Catégorie", CATEGORY[p.category]], ["Disponibilité", p.stock > 0 ? `${p.stock} en stock` : "Sur commande"]].map(([k, v], i) => (
                <motion.div key={k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} className="rounded-2xl bg-surface p-4 ring-1 ring-ink/[.07]">
                  <p className="text-[13px] text-ink/50">{k}</p><p className="mt-1 font-semibold">{v || "—"}</p>
                </motion.div>
              ))}
            </div>
          )}
          {tab === "fit" && (
            p.compatible_models.length ? (
              <div className="flex flex-wrap gap-2">
                {p.compatible_models.map((m, i) => (
                  <motion.div key={m.id} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * .04 }}>
                    <Link to={`/modeles/${m.slug}`} className="inline-flex items-center gap-1.5 rounded-xl bg-surface px-3.5 py-2.5 text-sm ring-1 ring-ink/10 transition hover:-translate-y-0.5 hover:ring-brand-500">
                      <Check size={14} className="text-brand-600" /> {m.name} <span className="text-ink/40">({years(m)})</span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : <p className="text-ink/60">Compatible avec la plupart des véhicules. Contactez-nous pour vérifier.</p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Related({ p }) {
  const { data } = useFetch(() => api.products({ category: p.category }), [p.category]);
  const list = (Array.isArray(data) ? data : []).filter((x) => x.id !== p.id).slice(0, 3);
  if (!list.length) return null;
  return (
    <div className="mt-20">
      <h2 className="text-[28px] font-bold">Vous aimerez aussi</h2>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((x, i) => (
          <motion.div key={x.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .6, ease: EASE, delay: i * .1 }}>
            <ProductCard p={x} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const { data: p, loading, error } = useFetch(() => api.product(slug), [slug]);
  const { vehicle } = useVehicle();
  const [qty, setQty] = useState(1);

  if (loading) return <Spinner />;
  if (error) return <div className="container-x py-12"><ErrorBox error={error} /></div>;

  const fits = vehicle && p.compatible_models.some((m) => m.id === vehicle.id);
  return (
    <section className="container-x py-10">
      <nav className="flex items-center gap-1.5 text-[14px] text-ink/55" aria-label="Fil d'Ariane">
        <Link to="/" className="hover:text-brand-700">Accueil</Link><ChevronRight size={14} />
        <Link to="/boutique" className="hover:text-brand-700">Boutique</Link><ChevronRight size={14} />
        <Link to={`/boutique?category=${p.category}`} className="hover:text-brand-700">{CATEGORY[p.category]}</Link>
      </nav>
      <div className="mt-6 grid gap-12 lg:grid-cols-2">
        <Gallery p={p} />
        <motion.div initial="h" animate="s" variants={{ s: { transition: { staggerChildren: .07 } } }}>
          {[
            <span key="c" className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-[13px] font-semibold text-brand-700">{CATEGORY[p.category]} · réf. {p.sku}</span>,
            <h1 key="t" className="mt-4 text-[32px] font-bold leading-tight sm:text-[40px]">{p.name}</h1>,
            <p key="d" className="mt-3 text-[17px] leading-relaxed text-ink/65">{p.short_description}</p>,
            vehicle && p.compatible_models.length > 0 ? (
              <div key="v" className={`mt-5 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold ${fits ? "bg-cell/10 text-cell" : "bg-volt/15 text-volt"}`}>
                {fits ? <><Check size={18} /> Compatible avec votre {vehicle.label}</> : <>Non listée pour votre {vehicle.label} : contactez-nous pour vérifier</>}
              </div>
            ) : null,
            <div key="p" className="mt-7 flex items-end gap-3">
              <span className="num text-[44px] font-extrabold leading-none">{eur(p.price)}</span>
              {p.compare_at_price > p.price && p.category?.startsWith("hv_pack") && <span className="pb-1 text-[15px] text-ink/55">Neuve constructeur : {eur(p.compare_at_price)}</span>}
            </div>,
            <p key="s" className="mt-2 flex items-center gap-2 text-sm text-ink/60">
              <span className={`relative flex h-2.5 w-2.5 ${p.stock > 0 ? "" : "opacity-40"}`}><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cell opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cell" /></span>
              {p.stock > 0 ? `En stock (${p.stock}), expédiée sous 48 h` : "Disponible sur commande"}
            </p>,
            <div key="b" className="mt-7 flex gap-3">
              <div className="flex items-center rounded-2xl bg-surface ring-1 ring-ink/10">
                <button className="p-4" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Moins"><Minus size={16} /></button>
                <span className="relative w-8 overflow-hidden text-center font-bold">
                  <AnimatePresence mode="popLayout" initial={false}><motion.span key={qty} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} className="num block">{qty}</motion.span></AnimatePresence>
                </span>
                <button className="p-4" onClick={() => setQty(Math.min(Math.max(1, p.stock), qty + 1))} aria-label="Plus"><Plus size={16} /></button>
              </div>
              <AddButton p={p} qty={qty} />
            </div>,
            <div key="g" className="mt-7 grid grid-cols-2 gap-3 text-sm">
              {[[ShieldCheck, `Garantie ${p.warranty_months} mois`], [Wrench, "Pose en atelier"], [Recycle, "Ancienne batterie reprise"], [Truck, "Livraison suivie"]].map(([I, t]) => (
                <div key={t} className="flex items-center gap-2.5 rounded-2xl bg-surface p-3.5 ring-1 ring-ink/[.08] transition hover:-translate-y-0.5 hover:shadow-soft"><I size={18} className="text-brand-600" />{t}</div>
              ))}
            </div>,
          ].filter(Boolean).map((el) => <motion.div key={el.key} variants={{ h: { opacity: 0, y: 18 }, s: { opacity: 1, y: 0, transition: { duration: .6, ease: EASE } } }}>{el}</motion.div>)}
        </motion.div>
      </div>
      <InfoTabs p={p} />
      <Related p={p} />
    </section>
  );
}
