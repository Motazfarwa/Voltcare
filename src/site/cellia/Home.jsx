import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BatteryCharging, Car, CircleCheck, Leaf, Phone, PlugZap, Search, ShieldCheck, Truck, Wrench, Zap } from "lucide-react";
import { api } from "../../lib/api";
import { PHONE, PHONE_HREF, eur } from "../../lib/format";
import { useVehicle } from "../../context/VehicleContext";
import ProductCard from "../../components/ProductCard";
import { Counter, Words } from "../../components/motion";
import { FAQ, POWERTRAIN, useCatalog, vehicleFromModel } from "../shared";
import { PHOTOS } from "../photos";
import { CarArt, FaqItem, Item, Parallax, Photo, Sparks, Stagger } from "../media";
import { PriceCompare } from "../sections";

const EASE = [0.2, 0.7, 0.2, 1];
const POPULAR = ["Yaris", "Prius", "Auris", "Zoe", "Niro", "C-HR"];

/* ------------------------------------------------------------------ big search by car model */
function CarSearch() {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  const [open, setOpen] = useState(false);
  const { setVehicle } = useVehicle();
  const nav = useNavigate();
  const box = useRef(null);

  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return; }
    const t = setTimeout(() => api.searchModels(q.trim()).then((r) => { setRes(r.slice(0, 6)); setOpen(true); }).catch(() => {}), 180);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => {
    const off = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, []);

  const pick = (m) => { setVehicle(vehicleFromModel(m)); nav(`/boutique?model=${m.id}`); };
  const submit = (e) => { e.preventDefault(); res[0] ? pick(res[0]) : nav(`/boutique${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`); };

  return (
    <motion.div ref={box} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease: EASE, delay: .5 }} className="relative z-20 mx-auto mt-9 max-w-2xl text-left">
      <form onSubmit={submit} className="flex items-center gap-2 rounded-[24px] bg-white p-2 shadow-lift ring-1 ring-ink/[.06] transition focus-within:ring-2 focus-within:ring-brand-600/40">
        <Car size={22} className="ml-3 shrink-0 text-brand-600" />
        <label htmlFor="car-q" className="sr-only">Modèle de votre voiture</label>
        <input id="car-q" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => res.length && setOpen(true)} autoComplete="off"
          placeholder="Votre voiture (ex. Yaris)" className="h-12 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-ink/40" />
        <button className="btn-primary h-12 shrink-0 px-5 text-[15px]"><Search size={18} /><span className="hidden sm:inline">Trouver ma batterie</span></button>
      </form>
      <AnimatePresence>
        {open && res.length > 0 && (
          <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .2 }}
            className="absolute inset-x-0 top-[68px] z-20 overflow-hidden rounded-[20px] bg-white p-1.5 shadow-lift ring-1 ring-ink/[.06]" role="listbox">
            {res.map((m, i) => (
              <motion.li key={m.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .04 }}>
                <button type="button" onClick={() => pick(m)} className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left hover:bg-brand-50">
                  <span><b className="font-semibold">{m.brand.name} {m.name}</b> <span className="text-ink/50">· {m.year_start}{m.year_end ? `–${m.year_end}` : "+"}</span></span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[12.5px] font-medium text-brand-700">{POWERTRAIN[m.powertrain] || m.powertrain}</span>
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[14px]">
        <span className="text-ink/50">Populaires :</span>
        {POPULAR.map((p) => <button key={p} type="button" onClick={() => setQ(p)} className="rounded-full bg-white/80 px-3.5 py-1.5 font-medium text-ink/75 ring-1 ring-ink/[.08] transition hover:-translate-y-0.5 hover:bg-white hover:text-brand-700">{p}</button>)}
      </div>
    </motion.div>
  );
}

/** Round photos floating around the headline (large screens). */
function Bubble({ src, art, className, delay, size }) {
  return (
    <motion.div initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .9, ease: EASE, delay }}
      className={`absolute hidden xl:block ${className}`}>
      <div className="animate-floaty" style={{ animationDelay: `${delay}s` }}>
        <Photo src={src} art={art} className={`${size} rounded-full border-[6px] border-white shadow-lift`} />
      </div>
    </motion.div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(120%_80%_at_50%_0%,#DDF4EC_0%,#F4FBF8_55%,#FFFFFF_100%)] pb-10 pt-[calc(var(--header-h)+48px)]">
      <Sparks count={16} color="#2FC79A" />
      <Bubble src={PHOTOS.evCharging2} art="charge" className="left-[4%] top-[150px]" size="h-40 w-40" delay={.3} />
      <Bubble src={PHOTOS.battery12v} art="battery" className="left-[9%] top-[390px]" size="h-28 w-28" delay={.5} />
      <Bubble src={PHOTOS.whiteCar} art="car" className="right-[4%] top-[140px]" size="h-44 w-44" delay={.4} />
      <Bubble src={PHOTOS.hybridBadge} art="car" className="right-[10%] top-[400px]" size="h-28 w-28" delay={.6} />

      <div className="container-x relative text-center">
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, ease: EASE }}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[14px] font-medium text-brand-700 shadow-soft">
          <BatteryCharging size={16} /> Batteries pour voitures classiques, hybrides et électriques
        </motion.p>
        <Words text="La batterie de votre voiture, trouvée en 30 secondes." className="mx-auto mt-6 max-w-3xl text-[44px] leading-[1.02] text-ink sm:text-[64px]" delay={.1} />
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .8, delay: .5 }}
          className="mx-auto mt-5 max-w-xl text-[18px] leading-relaxed text-ink/60">Tapez votre modèle : on vous montre les batteries compatibles, avec leur prix. Livraison ou pose près de chez vous.</motion.p>
        <CarSearch />
      </div>

      {/* wide photo with the animated car and promises */}
      <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: EASE, delay: .7 }} className="container-x mt-14">
        <div className="relative overflow-hidden rounded-[36px] shadow-lift">
          <Photo src={PHOTOS.road} alt="Voiture sur la route" art="car" zoom className="h-[300px] sm:h-[380px]" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-900/75 via-brand-900/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 grid gap-3 p-5 sm:grid-cols-4 sm:p-7">
            {[[ShieldCheck, "Garantie jusqu'à 24 mois"], [Truck, "Livrée en 48 h"], [Wrench, "Pose sur rendez-vous"], [Leaf, "Ancienne batterie recyclée"]].map(([I, t], i) => (
              <motion.div key={t} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 + i * .12, duration: .6, ease: EASE }}
                className="flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-3 text-[14.5px] font-medium text-ink backdrop-blur">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white"><I size={18} /></span>{t}
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ "what's your situation?" */
const SITUATIONS = [
  { icon: Car, bg: "#FFF1E3", fg: "#C2570C", photo: PHOTOS.battery12v, art: "battery", title: "Ma voiture ne démarre plus", text: "C'est souvent la batterie 12 V. Toutes les voitures en ont une.", cta: "Voir les batteries 12 V", to: "/boutique?category=battery_12v", cat: "battery_12v" },
  { icon: Zap, bg: "#E3F5EF", fg: "#0D7668", photo: PHOTOS.hybridBadge, art: "car", title: "Mon hybride affiche un voyant", text: "La batterie hybride s'use. On peut la réparer ou la remplacer.", cta: "Voir les batteries hybrides", to: "/boutique?category=hv_pack_reconditioned", cat: "hv_pack_reconditioned" },
  { icon: PlugZap, bg: "#E8EEFF", fg: "#3450C8", photo: PHOTOS.evCharging, art: "charge", title: "J'ai une voiture électrique", text: "Autonomie en baisse, recharge lente : modules et solutions de recharge.", cta: "Voir l'électrique", to: "/boutique?category=hv_module", cat: "hv_module" },
];

function Situations({ from }) {
  return (
    <section className="container-x py-24">
      <Words as="h2" text="Que se passe-t-il avec votre voiture ?" className="text-center text-[36px] sm:text-[46px]" />
      <p className="mx-auto mt-3 max-w-xl text-center text-[17px] text-ink/60">Choisissez votre situation, on vous guide vers la bonne batterie.</p>
      <Stagger className="mt-14 grid gap-6 md:grid-cols-3">
        {SITUATIONS.map((s) => (
          <Item key={s.title}>
            <Link to={s.to} className="group flex h-full flex-col rounded-[34px] p-3 transition duration-500 hover:-translate-y-2 hover:shadow-lift" style={{ background: s.bg }}>
              <Photo src={s.photo} alt="" art={s.art} className="aspect-[16/11] rounded-[26px]" imgClassName="group-hover:scale-110">
                <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-2xl bg-white shadow" style={{ color: s.fg }}><s.icon size={21} /></span>
                {from[s.cat] != null && <span className="absolute bottom-4 right-4 rounded-full bg-white px-3 py-1 text-[13.5px] text-ink/60 shadow">dès <b className="num text-ink">{eur(from[s.cat])}</b></span>}
              </Photo>
              <div className="flex flex-1 flex-col p-4 pt-5">
                <h3 className="text-[23px]">{s.title}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-ink/65">{s.text}</p>
                <span className="mt-auto flex items-center gap-2 pt-6 text-[15px] font-semibold" style={{ color: s.fg }}>
                  {s.cta}<ArrowRight size={17} className="transition duration-300 group-hover:translate-x-1.5" />
                </span>
              </div>
            </Link>
          </Item>
        ))}
      </Stagger>
      <p className="mt-10 text-center text-[15.5px] text-ink/60">
        Pas sûr ? <Link to="/diagnostic" className="font-semibold text-brand-700 underline decoration-brand-600/30 underline-offset-4 hover:decoration-brand-600">Faites le diagnostic gratuit en 2 minutes</Link>
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ products with animated filter */
const TABS = [["", "Toutes"], ["battery_12v", "12 V"], ["hv_pack_reconditioned", "Hybrides"], ["hv_module", "Modules"], ["charger", "Recharge"]];

function Products({ products }) {
  const [tab, setTab] = useState("");
  const list = products.filter((p) => !tab || p.category === tab).slice(0, 6);
  if (!products.length) return null;
  return (
    <section className="bg-night py-24">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <Words as="h2" text="Nos batteries" className="text-[36px] sm:text-[46px]" />
            <p className="mt-2 text-[17px] text-ink/60">Prix TTC, garantie incluse.</p>
          </div>
          <div className="flex flex-wrap gap-1 rounded-full bg-white p-1.5 shadow-soft" role="tablist">
            {TABS.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                className={`relative rounded-full px-4 py-2 text-[14.5px] font-medium transition-colors ${tab === k ? "text-white" : "text-ink/65 hover:text-ink"}`}>
                {tab === k && <motion.span layoutId="cel-tab" className="absolute inset-0 rounded-full bg-brand-600" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="relative">{l}</span>
              </button>
            ))}
          </div>
        </div>
        <motion.div layout className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.div key={p.id} layout initial={{ opacity: 0, scale: .94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .94 }}
                transition={{ duration: .45, ease: EASE, delay: i * .05 }}>
                <ProductCard p={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        {!list.length && <p className="mt-10 text-center text-ink/55">Bientôt disponible dans cette catégorie.</p>}
        <div className="mt-12 text-center"><Link to="/boutique" className="btn-ghost">Voir toutes les batteries <ArrowRight size={17} /></Link></div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ fitting: parallax photo + steps */
function Fitting() {
  const steps = [
    ["Trouvez", "Tapez le modèle de votre voiture. Seules les batteries compatibles s'affichent."],
    ["Commandez", "Paiement sécurisé. Choisissez la livraison ou la pose en atelier."],
    ["C'est posé", "On installe, on reprend l'ancienne batterie, et vous êtes garanti jusqu'à 24 mois."],
  ];
  return (
    <section className="container-x grid items-center gap-14 py-24 lg:grid-cols-2">
      <div className="relative">
        <Parallax amount={40} className="h-[440px] rounded-[36px] shadow-lift sm:h-[520px]">
          <Photo src={PHOTOS.underCar} alt="Pose d'une batterie à l'atelier" art="workshop" className="h-full w-full" />
        </Parallax>
        <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE, delay: .3 }}
          className="absolute -bottom-6 right-4 w-[72%] rounded-[26px] bg-white p-5 shadow-lift sm:right-[-24px]">
          <div className="flex items-center justify-between text-[14px]"><b>Batterie hybride Yaris III</b><span className="rounded-full bg-cell/15 px-2.5 py-0.5 font-semibold text-cell">En charge</span></div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-fog">
            <motion.div initial={{ width: "8%" }} whileInView={{ width: "92%" }} viewport={{ once: true }} transition={{ duration: 2.6, ease: "easeInOut", delay: .6 }} className="h-full rounded-full bg-[linear-gradient(90deg,rgb(var(--brand-600)),#2FE0A0)]" />
          </div>
          <div className="mt-2 flex justify-between text-[13px] text-ink/55"><span>Contrôle final avant remise</span><span className="num"><Counter to={92} suffix=" %" duration={2.6} /></span></div>
        </motion.div>
      </div>
      <div>
        <Words as="h2" text="Simple, du début à la fin" className="text-[36px] sm:text-[46px]" />
        <p className="mt-4 text-[17px] leading-relaxed text-ink/60">Pas besoin de connaître la référence de votre batterie. Le modèle de la voiture suffit.</p>
        <Stagger as="ol" className="mt-9 space-y-4">
          {steps.map(([t, d], i) => (
            <Item as="li" key={t} className="flex gap-4 rounded-[24px] bg-white p-5 shadow-soft ring-1 ring-ink/[.05]">
              <span className="num grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-600 text-[17px] font-bold text-white">{i + 1}</span>
              <div><h3 className="text-[20px]">{t}</h3><p className="mt-1 text-[15px] leading-relaxed text-ink/60">{d}</p></div>
            </Item>
          ))}
        </Stagger>
        <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          {["Prix TTC affichés", "Conseil gratuit", "Sans engagement"].map((t) => <li key={t} className="flex items-center gap-2"><CircleCheck size={18} className="text-brand-600" />{t}</li>)}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ counters band */
function Numbers({ models, products }) {
  return (
    <section className="relative overflow-hidden bg-brand-50 py-20">
      <motion.div aria-hidden="true" initial={{ x: "-110%" }} whileInView={{ x: "120%" }} viewport={{ once: true }} transition={{ duration: 6, ease: "linear" }}
        className="pointer-events-none absolute -bottom-10 left-0 w-[300px] opacity-[.12]"><CarArt /></motion.div>
      <Stagger className="container-x relative grid gap-10 text-center sm:grid-cols-2 lg:grid-cols-4">
        {[[models || 46, "", "modèles compatibles"], [products || 14, "", "références en boutique"], [24, " mois", "de garantie maximum"], [48, " h", "pour vous livrer"]].map(([n, s, l]) => (
          <Item key={l}>
            <p className="font-display text-[54px] font-bold leading-none text-brand-700"><Counter to={n} suffix={s} /></p>
            <p className="mt-2 text-[16px] text-ink/60">{l}</p>
          </Item>
        ))}
      </Stagger>
    </section>
  );
}

function FaqAndContact() {
  const [open, setOpen] = useState(0);
  return (
    <section className="container-x grid gap-6 py-24 lg:grid-cols-[1.6fr_1fr]">
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE }}
        className="rounded-[34px] bg-white p-7 shadow-soft ring-1 ring-ink/[.05] sm:p-9">
        <h2 className="text-[32px]">Vos questions</h2>
        <div className="mt-3 divide-y divide-ink/10">
          {FAQ.map(([q, a], i) => <FaqItem key={q} q={q} a={a} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />)}
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE, delay: .15 }}
        className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[34px] bg-brand-700 p-8 text-white sm:p-9">
        <Photo src={PHOTOS.evCharging2} alt="" art="charge" tone="dark" className="absolute inset-0 opacity-40" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-brand-700/95 via-brand-700/80 to-brand-800/95" />
        <div className="relative">
          <h2 className="text-[30px] leading-tight">Parlez à une conseillère</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-white/80">Donnez-nous le modèle de votre voiture, on vous dit quelle batterie choisir et combien ça coûte. Gratuit et sans engagement.</p>
        </div>
        <div className="relative mt-8 space-y-3">
          <a href={PHONE_HREF} className="btn h-14 w-full bg-white text-[16px] text-brand-700 hover:bg-brand-50"><Phone size={18} /><span className="num">{PHONE}</span></a>
          <Link to="/contact" className="btn h-14 w-full bg-white/10 text-[16px] text-white ring-1 ring-white/25 hover:bg-white/15">Écrire un message</Link>
        </div>
      </motion.div>
    </section>
  );
}

export default function CelliaHome() {
  const { products, from } = useCatalog();
  const [stats, setStats] = useState(null);
  useEffect(() => { api.stats().then(setStats).catch(() => {}); }, []);
  return (
    <>
      <Hero />
      <Situations from={from} />
      <Products products={products} />
      <PriceCompare from={from} />
      <Fitting />
      <Numbers models={stats?.models} products={stats?.products} />
      <FaqAndContact />
    </>
  );
}
