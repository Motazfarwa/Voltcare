import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, BatteryCharging, Bot, ChevronDown, Clock, Gauge, Leaf, MapPin, Phone, Plus, Search, ShieldCheck, Stethoscope, Wrench, Zap } from "lucide-react";
import { api } from "../lib/api";
import { PHONE, PHONE_HREF } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import Pack3D from "../components/Pack3D";
import ProductCard from "../components/ProductCard";
import { Counter, EASE, Magnetic, Reveal, Words } from "../components/motion";
import { Photo } from "../site/media";
import { CARS, PHOTOS } from "../site/photos";

const BRANDS = ["Toyota", "Lexus", "Renault", "Peugeot", "Hyundai", "Kia", "Tesla", "MG", "Volkswagen", "Nissan", "BMW", "Honda", "Citroën", "BYD", "Fiat"];
const openAssistant = () => window.dispatchEvent(new Event("open-assistant"));

/* ------------------------------------------------------------------ quick model search */
function QuickSearch({ dark = false }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  const { setVehicle } = useVehicle();
  const navigate = useNavigate();
  useEffect(() => {
    if (q.length < 2) { setRes([]); return; }
    const t = setTimeout(() => api.searchModels(q).then(setRes).catch(() => {}), 220);
    return () => clearTimeout(t);
  }, [q]);
  const pick = (m) => {
    setVehicle({ id: m.id, slug: m.slug, label: `${m.brand.name} ${m.name}`, brand: m.brand.name, model: m.name, powertrain: m.powertrain, year_start: m.year_start, battery_kwh: m.battery_kwh });
    navigate(`/diagnostic?model=${m.id}`);
  };
  return (
    <div className="relative w-full max-w-lg">
      <label htmlFor="qs" className="sr-only">Votre modèle</label>
      <Search size={19} className={`pointer-events-none absolute left-5 top-[29px] z-10 -translate-y-1/2 ${dark ? "text-white/60" : "text-ink/40"}`} />
      <input id="qs" autoComplete="off"
        className={`w-full rounded-full py-[18px] pl-[52px] pr-5 text-[16px] outline-none transition ${dark
          ? "bg-white/10 text-white ring-1 ring-white/25 backdrop-blur-xl placeholder:text-white/55 focus:bg-white/15 focus:ring-2 focus:ring-white/60"
          : "input glass"}`}
        placeholder="Trouvez votre modèle : Prius, Zoe, Model 3…" value={q} onChange={(e) => setQ(e.target.value)} />
      <AnimatePresence>
        {res.length > 0 && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            className="absolute z-30 mt-2 w-full overflow-hidden rounded-3xl bg-white p-1.5 text-ink shadow-lift ring-1 ring-ink/10">
            {res.map((m) => (
              <button key={m.id} onClick={() => pick(m)} className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-[15px] hover:bg-brand-50">
                <span><span className="font-semibold">{m.brand.name}</span> {m.name}</span>
                <span className="num text-sm text-ink/45">{m.year_start}–{m.year_end ?? "auj."}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ hero: full-screen photos */
const SLIDES = [
  { src: CARS.teslaDusk, alt: "Voiture électrique sur la route au crépuscule", tag: "100 % électrique", line: "Tesla, Zoe, Leaf, Kona, MG4…" },
  { src: CARS.corollaHybrid, alt: "Toyota Corolla hybride blanche", tag: "Hybride", line: "Prius, Yaris, Corolla, Auris, Lexus…" },
  { src: CARS.evParking, alt: "Voiture électrique en charge sur un parking", tag: "Recharge et 12 V", line: "Wallbox, câbles, batteries auxiliaires" },
];
const SLIDE_MS = 6500;

/** Live battery check card floating over the hero photo. */
function HealthCard() {
  const weak = [3, 8];
  return (
    <div className="w-[300px] rounded-[26px] bg-white/10 p-5 text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] ring-1 ring-white/20 backdrop-blur-2xl">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-white/80">Diagnostic en cours</p>
        <span className="flex items-center gap-1.5 rounded-full bg-cell/20 px-2.5 py-1 text-[11px] font-bold text-[#6EF0C0]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6EF0C0] animate-pulse2" />LIVE
        </span>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div className="relative h-[84px] w-[84px]">
          <svg viewBox="0 0 84 84" className="-rotate-90">
            <circle cx="42" cy="42" r="36" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="8" />
            <motion.circle cx="42" cy="42" r="36" fill="none" stroke="url(#hg)" strokeWidth="8" strokeLinecap="round"
              strokeDasharray={226} initial={{ strokeDashoffset: 226 }} animate={{ strokeDashoffset: 226 * 0.18 }}
              transition={{ duration: 2.2, ease: EASE, delay: 0.8 }} />
            <defs><linearGradient id="hg"><stop offset="0" stopColor="#0EA5E9" /><stop offset="1" stopColor="#6EF0C0" /></linearGradient></defs>
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <span className="font-display text-[22px] font-bold"><Counter to={82} suffix="%" /></span>
          </div>
        </div>
        <div className="text-[13px] leading-relaxed text-white/75">
          Santé de la batterie<br /><span className="font-semibold text-white">2 modules faibles</span><br />sur 12 mesurés
        </div>
      </div>
      <div className="mt-4 grid grid-cols-12 gap-1" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.span key={i} className={`h-9 rounded-md ${weak.includes(i) ? "bg-volt" : "bg-gradient-to-t from-charge to-[#6EF0C0]"}`}
            initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: weak.includes(i) ? [1, 0.45, 1] : 1 }}
            style={{ originY: 1 }}
            transition={{ scaleY: { delay: 1 + i * 0.07, duration: 0.5, ease: EASE }, opacity: weak.includes(i) ? { delay: 2, duration: 1.4, repeat: Infinity } : { delay: 1 + i * 0.07 } }} />
        ))}
      </div>
      <p className="mt-3 text-[12px] text-white/60">Seuls les modules en orange seront remplacés.</p>
    </div>
  );
}

function Hero() {
  const { openSelector } = useVehicle();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [i, reduce]);
  const slide = SLIDES[i];

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#060A14] text-white">
      {/* photos: cross-fade + slow zoom, parallax on scroll */}
      <motion.div style={{ y: photoY }} className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div key={i} className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.12 }} animate={{ opacity: 1, scale: 1.02 }} exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.4, ease: "easeInOut" }, scale: { duration: SLIDE_MS / 1000 + 1.5, ease: "linear" } }}>
            <Photo src={slide.src} alt={slide.alt} art="car" tone="dark" className="h-full w-full" />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,10,20,.92)_0%,rgba(6,10,20,.7)_42%,rgba(6,10,20,.15)_100%)]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#060A14] to-transparent" />
      <motion.div aria-hidden="true" className="absolute -left-40 top-1/3 h-[480px] w-[480px] rounded-full bg-brand-600/30 blur-[140px]"
        animate={{ x: [0, 60, 0], y: [0, -30, 0] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />

      <motion.div style={{ opacity: fade }} className="container-x relative z-10 flex w-full flex-1 flex-col justify-center pb-10 pt-32">
        <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-1.5 pr-4 text-[13px] font-semibold ring-1 ring-white/20 backdrop-blur-md">
              <span className="rounded-full bg-gradient-to-r from-brand-600 to-charge px-2.5 py-0.5 text-[12px]">Nouveau</span>
              Diagnostic gratuit en 2 minutes
            </motion.div>
            <Words text="L'énergie de votre voiture, réparée." className="mt-6 max-w-2xl text-[44px] font-bold leading-[1.02] sm:text-[66px]" delay={0.15} stagger={0.07} />
            <div className="mt-5 h-8 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p key={i} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}
                  className="flex items-center gap-2 text-[17px] text-white/80">
                  <Zap size={17} className="text-[#6EF0C0]" /><span className="font-semibold text-white">{slide.tag}</span><span className="hidden truncate text-white/60 sm:inline">· {slide.line}</span>
                </motion.p>
              </AnimatePresence>
            </div>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.6 }}
              className="mt-4 max-w-xl text-[18px] leading-relaxed text-white/70">
              Nous mesurons chaque module et ne remplaçons que ceux qui sont faibles. Jusqu'à cinq fois moins cher qu'une batterie neuve, avec une garantie jusqu'à 24 mois.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.75 }}
              className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic><Link to="/diagnostic" className="btn-primary px-7 py-4 text-[16px]">Demander un devis <ArrowRight size={18} /></Link></Magnetic>
              <a href={PHONE_HREF} className="btn bg-white/10 px-6 py-4 text-[16px] text-white ring-1 ring-white/25 backdrop-blur-md hover:-translate-y-0.5 hover:bg-white/20">
                <Phone size={17} /><span className="num">{PHONE}</span>
              </a>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.9 }} className="mt-6">
              <QuickSearch dark />
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
            className="relative hidden justify-self-end lg:block">
            <div className="animate-floaty"><HealthCard /></div>
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.6, type: "spring", stiffness: 200, damping: 16 }}
              className="absolute -bottom-10 -left-16 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-ink shadow-lift">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-cell/15 text-cell"><ShieldCheck size={20} /></span>
              <span className="text-[13px] leading-tight"><span className="block font-bold">Garantie jusqu'à 24 mois</span><span className="text-ink/55">réparations et reconditionnées</span></span>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.9, type: "spring", stiffness: 200, damping: 16 }}
              className="absolute -right-6 -top-12 flex items-center gap-2 rounded-2xl bg-white/95 px-4 py-2.5 text-[13px] font-semibold text-ink shadow-lift">
              <Clock size={16} className="text-brand-600" />Ouvert 7j/7
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* bottom bar: stats + slide indicators + scroll cue */}
      <div className="container-x relative z-10 w-full pb-8">
        <div className="flex flex-wrap items-end justify-between gap-6 border-t border-white/15 pt-6">
          <div className="grid grid-cols-3 gap-6 sm:gap-12">
                        {[[46, "", "modèles compatibles"], [2, " min", "pour le diagnostic"], [24, " mois", "de garantie", "jusqu'à "]].map(([n, s, l, pre]) => (
              <div key={l}>
                <p className="font-display text-[26px] font-bold sm:text-[34px]">{pre && <span className="text-[0.5em] font-semibold">{pre}</span>}<Counter to={n} suffix={s} /></p>
                <p className="text-[13px] text-white/55">{l}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-5">
            <div className="flex gap-2" role="tablist" aria-label="Photos">
              {SLIDES.map((s, n) => (
                <button key={s.tag} onClick={() => setI(n)} role="tab" aria-selected={n === i} aria-label={s.tag}
                  className="relative h-1.5 w-12 overflow-hidden rounded-full bg-white/20">
                  {n === i && <motion.span key={`p${i}`} className="absolute inset-y-0 left-0 rounded-full bg-white"
                    initial={{ width: reduce ? "100%" : "0%" }} animate={{ width: "100%" }} transition={{ duration: SLIDE_MS / 1000, ease: "linear" }} />}
                </button>
              ))}
            </div>
            <motion.button onClick={() => window.__lenis ? window.__lenis.scrollTo(window.innerHeight) : window.scrollTo({ top: window.innerHeight, behavior: "smooth" })}
              animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity }} aria-label="Défiler"
              className="hidden h-11 w-11 place-items-center rounded-full ring-1 ring-white/30 hover:bg-white/10 sm:grid">
              <ChevronDown size={20} />
            </motion.button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ brands */
function Marquee() {
  const row = [...BRANDS, ...BRANDS];
  return (
    <section className="relative border-b border-ink/[.07] bg-white py-7" aria-label="Marques prises en charge">
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <div className="flex w-max animate-marquee gap-14">
          {row.map((b, i) => (
            <span key={i} className="font-display text-[26px] font-semibold text-ink/25 transition-colors hover:text-brand-600">{b}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ by vehicle type (real photos) */
const TYPES = [
  { title: "Hybride", src: CARS.priusRoad, alt: "Toyota Prius sur une route de montagne", examples: "Prius, Yaris, Auris, Corolla, Lexus CT, Honda Insight", from: "Réparation dès 400 €" },
  { title: "Hybride rechargeable", src: CARS.volvoSuv, alt: "SUV hybride rechargeable dans un champ", examples: "SUV et berlines plug-in : Kia, Hyundai, Volvo, BMW", from: "Diagnostic gratuit" },
  { title: "100 % électrique", src: CARS.model3Hills, alt: "Voiture électrique blanche dans les collines", examples: "Tesla, Renault Zoe, Nissan Leaf, Hyundai Kona, MG4", from: "Modules dès 450 €" },
];

function VehicleTypes() {
  const { openSelector } = useVehicle();
  return (
    <section className="container-x py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Reveal><p className="text-[14px] font-semibold text-brand-600">Votre véhicule</p></Reveal>
          <Words as="h2" text="Hybride ou électrique, on s'en occupe." className="mt-3 max-w-2xl text-[36px] leading-[1.06] sm:text-[50px]" />
        </div>
        <Reveal delay={0.2}>
          <button onClick={openSelector} className="btn-ghost">Choisir mon modèle <ArrowRight size={16} /></button>
        </Reveal>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {TYPES.map((t, n) => (
          <Reveal key={t.title} delay={n * 0.12}>
            <Link to="/modeles" className="group relative block h-[440px] overflow-hidden rounded-panel shadow-soft ring-1 ring-ink/[.06]">
              <Photo src={t.src} alt={t.alt} art="car" tone="dark" className="absolute inset-0"
                imgClassName="transition-transform duration-[1400ms] ease-out group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent transition-opacity duration-500 group-hover:from-black/90" />
              <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[12px] font-bold text-ink backdrop-blur">{t.from}</span>
              <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                <h3 className="text-[28px]">{t.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/75">{t.examples}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-[15px] font-semibold">
                  Voir les modèles
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:translate-x-1"><ArrowRight size={16} /></span>
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ how we repair (3D pack) */
const STORY = [
  ["Mesure", "Chaque module est mesuré : tension et résistance interne. En atelier, c'est gratuit."],
  ["Détection", "Les modules faibles apparaissent immédiatement. Sur une Prius, souvent 2 ou 3 sur 28."],
  ["Remplacement", "On remplace uniquement ces modules, par des modules testés et appariés."],
  ["Équilibrage", "Tout le pack est rééquilibré. Votre batterie retrouve sa puissance, avec une garantie jusqu'à 24 mois."],
];

function Story() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [stage, setStage] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setStage(Math.min(3, Math.floor(v * 4.2))));
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <section ref={ref} className="relative h-[360vh] bg-white">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden pt-16">
        <div className="container-x grid w-full items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <Pack3D mode="story" stage={stage} />
          <div>
            <p className="text-[14px] font-semibold text-brand-600">Comment on répare</p>
            <h2 className="mt-3 text-[28px] leading-[1.12] sm:text-[38px]">Quatre étapes, sans remplacer toute la batterie.</h2>
            <div className="relative mt-8 pl-8">
              <div className="absolute left-0 top-1 h-[calc(100%-8px)] w-[2px] rounded bg-ink/10" />
              <motion.div className="absolute left-0 top-1 w-[2px] rounded bg-gradient-to-b from-charge to-brand-500" style={{ height: bar }} />
              {STORY.map(([t, d], n) => (
                <motion.div key={t} animate={{ opacity: stage === n ? 1 : 0.32, x: stage === n ? 0 : -4 }} transition={{ duration: 0.4 }} className="pb-5">
                  <p className="num text-[13px] font-semibold text-ink/50">0{n + 1}</p>
                  <h3 className="mt-1 text-[19px]">{t}</h3>
                  <p className="mt-1 max-w-md text-[15px] leading-relaxed text-ink/65">{d}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ services (photo cards) */
const SERVICES = [
  { icon: Stethoscope, title: "Diagnostic", price: "Gratuit", src: CARS.mechanic, alt: "Technicien dans le compartiment moteur", text: "Codes défaut et mesure de chaque module, rapport par email.", to: "/diagnostic" },
  { icon: Gauge, title: "Équilibrage", price: "Dès 149 €", src: PHOTOS.batteryBench, alt: "Batterie et chargeur sur l'établi", text: "Charge et décharge contrôlées pour récupérer de l'autonomie.", to: "/services" },
  { icon: Wrench, title: "Réparation", price: "400 – 1 200 €", src: PHOTOS.lift, alt: "Voiture sur un pont élévateur", text: "Seuls les modules faibles changent, testés avant montage.", to: "/services" },
  { icon: BatteryCharging, title: "Remplacement", price: "Dès 990 €", src: CARS.camry, alt: "Toyota hybride grise", text: "Batterie reconditionnée ou neuve, posée en atelier ou chez vous.", to: "/boutique" },
];

function Services() {
  return (
    <section className="bg-white pb-28 pt-4">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Reveal><p className="text-[14px] font-semibold text-brand-600">Nos services</p></Reveal>
            <Words as="h2" text="Du test gratuit à la pose." className="mt-3 text-[36px] leading-tight sm:text-[50px]" />
          </div>
          <Reveal delay={0.15}><p className="max-w-sm text-[16px] leading-relaxed text-ink/60">Des prix affichés à l'avance. Le prix exact vous est donné après le diagnostic, sans surprise.</p></Reveal>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, n) => (
            <Reveal key={s.title} delay={n * 0.1}>
              <Link to={s.to} className="group flex h-full flex-col overflow-hidden rounded-panel bg-surface shadow-soft ring-1 ring-ink/[.06] transition duration-500 hover:-translate-y-2 hover:shadow-lift">
                <div className="relative h-48 overflow-hidden">
                  <Photo src={s.src} alt={s.alt} art="workshop" className="absolute inset-0" imgClassName="transition-transform duration-[1200ms] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-2xl bg-white text-brand-600 shadow-lift transition duration-500 group-hover:-rotate-6 group-hover:scale-110"><s.icon size={21} /></span>
                  <span className="num absolute bottom-4 right-4 rounded-full bg-white px-3 py-1 text-[13px] font-bold text-ink">{s.price}</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="flex items-center justify-between text-[21px]">{s.title}<ArrowUpRight size={19} className="text-ink/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600" /></h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink/60">{s.text}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ prices */
const PRICES = [
  ["Réparation des modules", "400 – 1 200 €", 0.2, true],
  ["Batterie reconditionnée", "1 000 – 2 500 €", 0.42, false],
  ["Batterie neuve constructeur", "3 000 – 6 000 €", 1, false],
];

function Prices() {
  return (
    <section className="container-x py-28">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:items-end">
        <div>
          <Reveal><p className="text-[14px] font-semibold text-brand-600">Le bon calcul</p></Reveal>
          <Words as="h2" text="Jusqu'à cinq fois moins cher." className="mt-3 text-[40px] leading-[1.05] sm:text-[56px]" />
          <Reveal delay={0.2}><p className="mt-5 max-w-md text-[18px] leading-relaxed text-ink/60">Prix indicatifs pour une batterie hybride. Après le diagnostic, nous vous disons quelle option convient, chiffres à l'appui.</p></Reveal>
        </div>
        <div className="space-y-7">
          {PRICES.map(([label, price, w, best], n) => (
            <div key={label}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[16px] font-semibold">{label} {best && <span className="ml-2 rounded-full bg-cell/15 px-2.5 py-0.5 text-[12px] text-cell">le plus fréquent</span>}</p>
                <p className="num font-display text-[18px] font-semibold">{price}</p>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-ink/[.06]">
                <motion.div className={`h-full rounded-full ${best ? "bg-gradient-to-r from-brand-600 to-charge shadow-[0_0_16px_rgba(47,91,255,.35)]" : "bg-ink/20"}`}
                  initial={{ width: 0 }} whileInView={{ width: `${w * 100}%` }} viewport={{ once: true, margin: "-15%" }}
                  transition={{ duration: 1.4, ease: EASE, delay: 0.15 * n }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ why us (photo band, parallax) */
function WhyUs() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const items = [
    [ShieldCheck, "Garantie jusqu'à 24 mois", "12 ou 24 mois selon la batterie et l'intervention, indiqués sur chaque fiche."],
    [MapPin, "À l'atelier ou chez vous", "Techniciens habilités haute tension, selon votre zone."],
    [Leaf, "Ancienne batterie recyclée", "Rien ne part à la décharge, les modules sains sont réutilisés."],
  ];
  return (
    <section ref={ref} className="relative overflow-hidden bg-[#060A14] py-28 text-white">
      <motion.div style={{ y }} className="absolute inset-[-12%_0]">
        <Photo src={CARS.evParking} alt="" art="charge" tone="dark" className="h-full w-full opacity-40" />
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#060A14] via-[#060A14]/80 to-[#060A14]/40" />
      <div className="container-x relative grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <Reveal><p className="text-[14px] font-semibold text-[#6EF0C0]">Pourquoi VoltCare</p></Reveal>
          <Words as="h2" text="Une batterie qui repart, sans mauvaise surprise." className="mt-3 text-[36px] leading-[1.06] sm:text-[50px]" />
          <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
                     {[[46, "", "modèles"], [24, " mois", "garantie", "jusqu'à "], [2, " min", "diagnostic"], [7, "j/7", "ouvert"]].map(([n, s, l, pre], k) => (
              <Reveal key={l} delay={k * 0.08}>
                <p className="whitespace-nowrap font-display text-[30px] font-bold">{pre && <span className="text-[0.5em] font-semibold">{pre}</span>}<Counter to={n} suffix={s} /></p>
                <p className="text-[13px] text-white/55">{l}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          {items.map(([Icon, t, d], k) => (
            <Reveal key={t} delay={0.1 + k * 0.12}>
              <div className="flex items-start gap-5 rounded-[22px] bg-white/[.07] p-6 ring-1 ring-white/15 backdrop-blur-md transition duration-500 hover:bg-white/[.12]">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-charge"><Icon size={22} /></span>
                <div><h3 className="text-[19px]">{t}</h3><p className="mt-1 text-[15px] leading-relaxed text-white/65">{d}</p></div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ shop */
function Shop({ products }) {
  if (!products.length) return null;
  return (
    <section className="py-28">
      <div className="container-x flex flex-wrap items-end justify-between gap-4">
        <div>
          <Reveal><p className="text-[14px] font-semibold text-brand-600">Boutique</p></Reveal>
          <Words as="h2" text="Batteries reconditionnées" className="mt-3 text-[36px] leading-tight sm:text-[48px]" />
        </div>
        <Link to="/boutique" className="btn-ghost">Toute la boutique <ArrowRight size={16} /></Link>
      </div>
      <div className="container-x mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p, n) => <Reveal key={p.id} delay={n * 0.1}><ProductCard p={p} /></Reveal>)}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ phone follow-up */
function Calls() {
  const rows = [["Véhicule", "Toyota Prius III, 2012, 190 000 km"], ["Constat", "Voyant hybride allumé, code P0A80"], ["Proposé", "Diagnostic gratuit demain à 10 h"], ["Prochaine étape", "Rendez-vous confirmé par SMS"]];
  const Track = ({ color, phase }) => (
    <div className="flex h-10 items-center gap-[3px]">
      {Array.from({ length: 48 }).map((_, n) => (
        <span key={n} className="w-[3px] flex-1 origin-center rounded-full"
          style={{ height: `${30 + ((n * 37) % 70)}%`, background: color, opacity: (n + phase) % 16 < 8 ? 0.95 : 0.15,
            animation: `wave ${0.9 + (n % 5) * 0.15}s ease-in-out ${(n % 7) * 0.08}s infinite` }} />
      ))}
    </div>
  );
  return (
    <section className="relative overflow-hidden bg-white py-28">
      <div className="absolute right-0 top-1/2 h-[500px] w-[600px] -translate-y-1/2 rounded-full bg-brand-600/10 blur-[140px]" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Reveal><p className="text-[14px] font-semibold text-brand-600">Au téléphone</p></Reveal>
          <Words as="h2" text="Un vrai conseiller. Et rien ne se perd." className="mt-3 text-[38px] leading-[1.06] sm:text-[52px]" />
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-[27rem] text-[18px] leading-relaxed text-ink/60">
              Vous parlez à un conseiller de l'atelier. Après l'appel, votre demande est résumée et suivie : véhicule, symptômes,
              prix annoncé, date de rappel. Vous n'avez jamais à répéter votre histoire.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={PHONE_HREF} className="btn-primary px-7 py-4 text-[16px]"><Phone size={18} /><span className="num">{PHONE}</span></a>
              <button onClick={openAssistant} className="btn-ghost px-6 py-4 text-[16px]"><Bot size={18} />Écrire à l'assistant</button>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <div className="glass rounded-panel p-7 shadow-lift sm:p-9">
            <div className="flex items-center justify-between">
              <p className="text-[15px] font-semibold">Exemple de suivi d'appel</p>
              <span className="flex items-center gap-2 rounded-full bg-cell/10 px-3 py-1 text-[13px] font-semibold text-cell"><span className="h-2 w-2 rounded-full bg-cell animate-pulse2" />Suivi en cours</span>
            </div>
            <div className="mt-6 space-y-2" aria-hidden="true">
              <div className="flex items-center gap-4"><span className="w-20 text-[13px] text-ink/45">Client</span><div className="flex-1"><Track color="#0F1729" phase={0} /></div></div>
              <div className="flex items-center gap-4"><span className="w-20 text-[13px] text-ink/45">Conseiller</span><div className="flex-1"><Track color="#2F5BFF" phase={8} /></div></div>
            </div>
            <dl className="mt-6 divide-y divide-ink/[.07] text-[15px]">
              {rows.map(([k, v], n) => (
                <motion.div key={k} initial={{ opacity: 0, x: 12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 + n * 0.15, duration: 0.6, ease: EASE }}
                  className="grid grid-cols-[130px_1fr] gap-3 py-3"><dt className="text-ink/45">{k}</dt><dd>{v}</dd></motion.div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ FAQ */
const FAQ = [
  ["Le diagnostic est-il vraiment gratuit ?", "Oui, gratuit et sans engagement. En atelier il prend environ 2 minutes : lecture des codes défaut et mesure de chaque module. Vous recevez le rapport par email."],
  ["Combien coûte une réparation ?", "En général entre 400 et 1 200 € pour une batterie hybride, car seuls les modules faibles sont changés. L'équilibrage commence à 149 € et un remplacement complet à 990 €. Le prix exact vous est donné après le diagnostic."],
  ["Quelle est la garantie ?", "Garantie jusqu'à 24 mois : 12 ou 24 mois selon la batterie et l'intervention. La durée exacte est indiquée sur chaque produit, chaque service et sur votre devis."],
  ["Pouvez-vous venir chez moi ?", "Oui, selon votre zone : nos techniciens habilités haute tension se déplacent. Pour un produit de la boutique, la pose en atelier ou à domicile est à 89 €."],
  ["J'ai un voyant allumé, puis-je encore rouler ?", "Cela dépend du code. En cas de voyant rouge, d'odeur de brûlé ou de fumée, arrêtez-vous et coupez le contact. Sinon, consultez la page Codes défaut ou demandez à notre assistant, il vous répond tout de suite."],
  ["Quelles marques prenez-vous en charge ?", `Les hybrides et électriques des principales marques : ${BRANDS.slice(0, 10).join(", ")}… La liste complète est sur la page Modèles.`],
];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="container-x pb-28">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <Reveal><p className="text-[14px] font-semibold text-brand-600">Questions fréquentes</p></Reveal>
          <Words as="h2" text="Vous vous posez la question ?" className="mt-3 text-[36px] leading-tight sm:text-[46px]" />
          <Reveal delay={0.2}>
            <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-ink/60">Une autre question sur votre véhicule ? Notre assistant connaît nos prix, nos stocks et les codes défaut.</p>
            <button onClick={openAssistant} className="btn-primary mt-7"><Bot size={18} />Poser ma question</button>
          </Reveal>
        </div>
        <div className="space-y-3">
          {FAQ.map(([q, a], n) => (
            <Reveal key={q} delay={n * 0.05}>
              <div className={`rounded-[22px] bg-surface ring-1 transition-all duration-300 ${open === n ? "shadow-lift ring-brand-600/25" : "shadow-soft ring-ink/[.06] hover:ring-ink/15"}`}>
                <button onClick={() => setOpen(open === n ? -1 : n)} aria-expanded={open === n}
                  className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left text-[17px] font-semibold">
                  {q}
                  <motion.span animate={{ rotate: open === n ? 45 : 0 }} transition={{ duration: 0.3 }}
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors ${open === n ? "bg-brand-600 text-white" : "bg-fog text-ink"}`}><Plus size={18} /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open === n && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
                      <p className="px-6 pb-6 text-[16px] leading-relaxed text-ink/65">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ guides */
function Guides({ guides }) {
  if (!guides.length) return null;
  return (
    <section className="container-x pb-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Words as="h2" text="Comprendre sa batterie" className="text-[36px] leading-tight sm:text-[48px]" />
        <Link to="/guides" className="btn-ghost">Tous les guides <ArrowRight size={16} /></Link>
      </div>
      <ul className="mt-10 divide-y divide-ink/[.08] border-y border-ink/[.08]">
        {guides.map((g, n) => (
          <Reveal as="li" key={g.id} delay={n * 0.06}>
            <Link to={`/guides/${g.slug}`} className="group flex items-center justify-between gap-6 py-7">
              <div>
                <h3 className="text-[20px] transition-colors group-hover:text-brand-600 sm:text-[24px]">{g.title}</h3>
                <p className="mt-1.5 text-[15px] text-ink/50">{g.excerpt}</p>
              </div>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full ring-1 ring-ink/15 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600">
                <ArrowUpRight size={20} />
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ final call to action */
function FinalCTA() {
  const { openSelector } = useVehicle();
  return (
    <section className="container-x">
      <Reveal>
        <div className="relative overflow-hidden rounded-[36px] bg-[#060A14] text-white shadow-lift">
          <Photo src={CARS.evFront} alt="" art="car" tone="dark" zoom className="absolute inset-0 opacity-60" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#060A14] via-[#060A14]/75 to-transparent" />
          <div className="relative px-8 py-20 sm:px-14 sm:py-24">
            <Words as="h2" text="Un voyant allumé ? Commencez par le diagnostic." className="max-w-2xl text-[34px] leading-[1.08] sm:text-[52px]" />
            <p className="mt-5 max-w-md text-[18px] text-white/70">Gratuit, sans engagement, résultat en deux minutes.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Magnetic><button onClick={openSelector} className="btn-primary px-8 py-4 text-[16px]">Lancer mon diagnostic <ArrowRight size={18} /></button></Magnetic>
              <a href={PHONE_HREF} className="btn bg-white px-7 py-4 text-[16px] text-ink hover:-translate-y-0.5"><Phone size={18} />Appeler l'atelier</a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [guides, setGuides] = useState([]);
  useEffect(() => {
    api.products({ category: "hv_pack_reconditioned" }).then((p) => setProducts(p.slice(0, 3))).catch(() => {});
    api.guides().then((g) => setGuides(g.slice(0, 4))).catch(() => {});
  }, []);
  return (
    <>
      <Hero />
      <Marquee />
      <VehicleTypes />
      <Services />
      <Story />
      <Prices />
      <WhyUs />
      <Shop products={products} />
      <Calls />
      <Faq />
      <Guides guides={guides} />
      <FinalCTA />
    </>
  );
}
