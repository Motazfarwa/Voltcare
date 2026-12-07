import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CalendarCheck, Car, Check, ChevronDown, CreditCard, Phone, Recycle, ShieldCheck, Stethoscope, Truck, Wrench, Zap } from "lucide-react";
import { api } from "../../lib/api";
import { PHONE, PHONE_HREF, eur } from "../../lib/format";
import { useVehicle } from "../../context/VehicleContext";
import ProductCard from "../../components/ProductCard";
import { Counter, Words } from "../../components/motion";
import { FAQ, POWERTRAIN, useCatalog, vehicleFromModel } from "../shared";
import { PHOTOS } from "../photos";
import { BatteryArt, CarArt, FaqItem, Item, Marquee, Parallax, Photo, Sparks, Stagger, Tilt } from "../media";
import { PriceCompare } from "../sections";

const EASE = [0.2, 0.7, 0.2, 1];
const BRANDS = ["Toyota", "Lexus", "Honda", "Hyundai", "Kia", "Renault", "Peugeot", "Citroën", "Nissan", "Tesla", "BMW", "Volkswagen", "MG", "BYD", "Fiat"];

/* ------------------------------------------------------------------ battery finder */
function Select({ id, label, value, onChange, disabled, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-semibold text-ink/70">{label}</label>
      <div className="relative">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}
          className="h-[52px] w-full appearance-none rounded-xl bg-fog px-4 pr-10 text-[15.5px] font-medium text-ink outline-none ring-1 ring-ink/10 transition focus:bg-white focus:ring-2 focus:ring-brand-600/50 disabled:opacity-50">
          {children}
        </select>
        <ChevronDown size={18} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/45" />
      </div>
    </div>
  );
}

function Finder() {
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const { setVehicle } = useVehicle();
  const nav = useNavigate();
  useEffect(() => { api.brands().then(setBrands).catch(() => {}); }, []);
  useEffect(() => { setModel(""); setModels([]); if (brand) api.brandModels(brand).then((d) => setModels(d.models || d)).catch(() => {}); }, [brand]);

  const submit = (e) => {
    e.preventDefault();
    const m = models.find((x) => String(x.id) === model);
    if (!m) return;
    setVehicle(vehicleFromModel({ ...m, brand: m.brand || brands.find((x) => x.slug === brand) }));
    nav(`/boutique?model=${m.id}`);
  };

  return (
    <motion.form onSubmit={submit} initial={{ opacity: 0, y: 40, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .9, ease: EASE, delay: .35 }}
      className="relative rounded-[24px] bg-white p-6 shadow-[0_40px_80px_-30px_rgba(0,0,0,.55)] sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFC400] text-brand-700"><Car size={23} /></span>
        <div>
          <h2 className="text-[22px] text-ink">Trouvez votre batterie</h2>
          <p className="text-[14px] text-ink/55">Seules les batteries compatibles s'affichent.</p>
        </div>
      </div>
      <div className="mt-6 space-y-4">
        <Select id="f-brand" label="1. Marque de la voiture" value={brand} onChange={setBrand}>
          <option value="">Choisir la marque</option>
          {brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
        </Select>
        <Select id="f-model" label="2. Modèle" value={model} onChange={setModel} disabled={!brand}>
          <option value="">{brand ? "Choisir le modèle" : "Choisissez d'abord la marque"}</option>
          {models.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.year_start}{m.year_end ? `–${m.year_end}` : "+"}) · {POWERTRAIN[m.powertrain] || m.powertrain}</option>)}
        </Select>
      </div>
      <button disabled={!model} className="btn-primary mt-6 h-14 w-full text-[16px]">Voir les batteries compatibles <ArrowRight size={18} /></button>
      <p className="mt-4 text-center text-[14px] text-ink/55">
        Vous ne trouvez pas votre voiture ? <a href={PHONE_HREF} className="font-semibold text-brand-600 underline-offset-2 hover:underline">Appelez-nous</a>
      </p>
    </motion.form>
  );
}

/* ------------------------------------------------------------------ hero: workshop photo, slow zoom */
function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-800 pt-[var(--header-h)] text-white">
      <Photo src={PHOTOS.mechanic} alt="" art="car" tone="dark" zoom className="absolute inset-0" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgb(var(--brand-800))_0%,rgb(var(--brand-800)/.92)_38%,rgb(var(--brand-800)/.55)_70%,rgb(var(--brand-800)/.35)_100%)]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-brand-800/80 to-transparent" />
      <Sparks count={22} />

      <div className="container-x relative grid items-center gap-12 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24">
        <div>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[13.5px] font-semibold backdrop-blur ring-1 ring-white/20">
            <BadgeCheck size={16} className="text-[#FFC400]" /> Vente, pose et réparation de batteries auto
          </motion.p>
          <Words as="h1" text="La bonne batterie pour votre voiture, au juste prix." className="mt-6 text-[42px] leading-[1.04] sm:text-[60px]" delay={.1} />
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease: EASE, delay: .6 }}
            className="mt-6 max-w-lg text-[18px] leading-relaxed text-white/75">
            Batteries hybrides, électriques et 12 V. Choisissez votre voiture, on vous montre la batterie qui va avec. Livrée chez vous ou posée dans notre atelier.
          </motion.p>
          <motion.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: .1, delayChildren: .8 } } }}
            className="mt-8 hidden max-w-lg gap-3 text-[15px] font-medium sm:grid sm:grid-cols-2">
            {[[ShieldCheck, "Garantie jusqu'à 24 mois"], [Truck, "Livraison en 48 h"], [Wrench, "Pose en 1 h en atelier"], [Recycle, "Ancienne batterie reprise"]].map(([I, t]) => (
              <motion.li key={t} variants={{ hidden: { opacity: 0, x: -14 }, show: { opacity: 1, x: 0 } }} className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FFC400] text-brand-700"><I size={17} /></span>{t}
              </motion.li>
            ))}
          </motion.ul>
        </div>
        <Tilt max={5}><Finder /></Tilt>
      </div>

      <div className="relative border-t border-white/10 bg-brand-900/60 py-5 backdrop-blur">
        <Marquee speed={45} className="text-[17px] font-bold text-white/45">
          <span className="text-[13px] font-semibold uppercase tracking-[.12em] text-[#FFC400]">Compatible avec</span>
          {BRANDS.map((b) => <span key={b} className="flex items-center gap-10">{b}<Zap size={14} className="text-[#FFC400]/70" /></span>)}
        </Marquee>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ battery types with photos */
const TYPES = [
  { cat: "battery_12v", photo: PHOTOS.battery12v, art: "battery", title: "Batterie 12 V", who: "Pour toutes les voitures : essence, diesel, hybride.", sign: "La voiture ne démarre plus, le démarreur tourne lentement." },
  { cat: "hv_pack_reconditioned", photo: PHOTOS.hybridBadge, art: "car", title: "Batterie hybride reconditionnée", who: "Toyota, Lexus, Honda… testée et garantie 24 mois.", sign: "Voyant « Check hybrid system », autonomie en baisse." },
  { cat: "hv_pack_new", photo: PHOTOS.engineBay, art: "battery", title: "Batterie hybride neuve", who: "La solution neuve, qualité d'origine.", sign: "Pour garder la voiture longtemps, sans compromis." },
  { cat: "hv_module", photo: PHOTOS.evEngine, art: "charge", title: "Modules et réparation", who: "On ne remplace que les modules usés.", sign: "La solution la plus économique pour une hybride." },
];

function Types({ from }) {
  return (
    <section className="container-x py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <Words as="h2" text="Quelle batterie cherchez-vous ?" className="text-[34px] leading-[1.08] text-brand-700 sm:text-[44px]" />
          <p className="mt-3 text-[17px] text-ink/60">Quatre familles, expliquées simplement. Prix TTC.</p>
        </div>
        <Link to="/boutique" className="group flex items-center gap-2 font-semibold text-brand-600">Toute la boutique <ArrowRight size={18} className="transition group-hover:translate-x-1" /></Link>
      </div>
      <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {TYPES.map((t) => (
          <Item key={t.cat}>
            <Link to={`/boutique?category=${t.cat}`} className="group flex h-full flex-col overflow-hidden rounded-[22px] bg-white shadow-soft ring-1 ring-ink/[.07] transition duration-500 hover:-translate-y-2 hover:shadow-lift">
              <Photo src={t.photo} alt={t.title} art={t.art} className="aspect-[4/3]" imgClassName="group-hover:scale-110">
                <div className="absolute inset-0 bg-gradient-to-t from-brand-900/70 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-4 rounded-full bg-white/95 px-3 py-1 text-[13px] text-ink shadow">
                  {from[t.cat] != null ? <>dès <b className="num">{eur(from[t.cat])}</b></> : "Sur devis"}
                </span>
              </Photo>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-[19px] text-ink">{t.title}</h3>
                <p className="mt-1.5 text-[14.5px] text-ink/60">{t.who}</p>
                <p className="mt-3 rounded-xl bg-[#FFC400]/15 px-3 py-2 text-[13.5px] text-ink/75"><b>Signe :</b> {t.sign}</p>
                <span className="mt-auto flex items-center gap-2 pt-5 text-[15px] font-semibold text-brand-600">
                  Voir les batteries
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-600 text-white transition duration-300 group-hover:translate-x-1 group-hover:bg-[#FFC400] group-hover:text-ink"><ArrowRight size={16} /></span>
                </span>
              </div>
            </Link>
          </Item>
        ))}
      </Stagger>
    </section>
  );
}

/* ------------------------------------------------------------------ counters on navy with the animated car */
function Numbers({ models, stock }) {
  const items = [[models || 46, "", "modèles de voitures compatibles"], [stock || 14, "", "batteries prêtes à partir"], [24, " mois", "de garantie maximum"], [48, " h", "pour vous livrer"]];
  return (
    <section className="relative overflow-hidden bg-brand-700 py-20 text-white">
      <div aria-hidden="true" className="absolute -right-24 top-1/2 hidden w-[620px] -translate-y-1/2 opacity-20 lg:block"><CarArt dark /></div>
      <div className="container-x relative">
        <Stagger className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(([n, suf, label]) => (
            <Item key={label}>
              <p className="text-[56px] font-extrabold leading-none text-[#FFC400]"><Counter to={n} suffix={suf} /></p>
              <p className="mt-3 max-w-[200px] text-[16px] text-white/75">{label}</p>
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function BestSellers({ products }) {
  const list = products.slice(0, 4);
  if (!list.length) return null;
  return (
    <section className="bg-fog py-24">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Words as="h2" text="Les plus vendues" className="text-[34px] leading-[1.08] text-brand-700 sm:text-[44px]" />
            <p className="mt-2 text-[17px] text-ink/60">En stock, expédiées sous 48 h.</p>
          </div>
          <Link to="/boutique" className="btn-ghost">Voir toutes les batteries <ArrowRight size={17} /></Link>
        </div>
        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => <Item key={p.id}><ProductCard p={p} /></Item>)}
        </Stagger>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ workshop: parallax photos */
function Workshop() {
  const checks = ["Test de chaque module sur banc", "Remplacement des seuls modules usés", "Équilibrage et essai sur route", "Ancienne batterie reprise et recyclée"];
  return (
    <section className="container-x grid items-center gap-14 py-24 lg:grid-cols-2">
      <div className="relative h-[460px] sm:h-[540px]">
        <Parallax amount={40} className="absolute inset-y-0 left-0 right-[18%] rounded-[28px] shadow-lift">
          <Photo src={PHOTOS.lift} alt="Voiture sur le pont dans l'atelier" art="workshop" className="h-full w-full" />
        </Parallax>
        <motion.div initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE, delay: .2 }}
          className="absolute bottom-0 right-0 w-[52%] overflow-hidden rounded-[24px] border-[6px] border-white shadow-lift">
          <Photo src={PHOTOS.batteryBench} alt="Batterie testée sur l'établi" art="battery" className="aspect-square" />
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: .8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: .6, delay: .6 }}
          className="animate-floaty absolute left-4 top-6 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-lift">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-cell/15 text-cell"><Check size={22} /></span>
          <span><b className="block text-[15px]">Exemple : Prius III</b><span className="text-[13px] text-ink/55">28 modules testés, 3 remplacés</span></span>
        </motion.div>
      </div>
      <div>
        <p className="font-semibold text-brand-600">Notre atelier</p>
        <Words as="h2" text="On répare aussi votre batterie hybride." className="mt-3 text-[34px] leading-[1.08] text-brand-700 sm:text-[44px]" />
        <p className="mt-4 text-[17px] leading-relaxed text-ink/65">Une batterie hybride usée a presque toujours quelques modules faibles. On les repère, on les remplace, et votre voiture repart pour des années, souvent pour bien moins cher qu'une batterie neuve.</p>
        <Stagger as="ul" className="mt-7 space-y-3">
          {checks.map((c) => (
            <Item as="li" key={c} className="flex items-center gap-3 text-[16px] font-medium">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#FFC400] text-brand-700"><Check size={15} strokeWidth={3} /></span>{c}
            </Item>
          ))}
        </Stagger>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link to="/contact" className="btn-primary h-13 px-6 py-3.5"><CalendarCheck size={18} />Prendre rendez-vous</Link>
          <Link to="/services" className="btn-ghost px-6 py-3.5">Voir les tarifs</Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ how it works: line draws itself */
function HowItWorks() {
  const steps = [
    [Car, "Choisissez votre voiture", "Marque et modèle suffisent. On affiche uniquement ce qui est compatible."],
    [CreditCard, "Commandez en ligne", "Paiement sécurisé. Livraison à domicile, chez votre garagiste ou en atelier."],
    [Wrench, "Roulez tranquille", "Pose en 1 h environ, ancienne batterie reprise, garantie jusqu'à 24 mois."],
  ];
  return (
    <section className="bg-fog py-24">
      <div className="container-x">
        <Words as="h2" text="Comment ça marche" className="text-center text-[34px] text-brand-700 sm:text-[44px]" />
        <div className="relative mt-16">
          <motion.div aria-hidden="true" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EASE }}
            className="absolute left-[16%] right-[16%] top-8 hidden h-[3px] origin-left rounded-full bg-[repeating-linear-gradient(90deg,#FFC400_0_14px,transparent_14px_24px)] md:block" />
          <Stagger as="ol" className="relative grid gap-10 md:grid-cols-3">
            {steps.map(([I, t, d], i) => (
              <Item as="li" key={t} className="text-center">
                <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-600 text-[#FFC400] shadow-lift">
                  <I size={26} />
                  <span className="num absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-[#FFC400] text-[13px] font-extrabold text-brand-700">{i + 1}</span>
                </span>
                <h3 className="mt-6 text-[20px]">{t}</h3>
                <p className="mx-auto mt-2 max-w-xs text-[15.5px] leading-relaxed text-ink/60">{d}</p>
              </Item>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

function Help() {
  return (
    <section className="container-x py-24">
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .9, ease: EASE }}
        className="relative overflow-hidden rounded-[30px] bg-brand-700 text-white">
        <Photo src={PHOTOS.evCharging} alt="" art="charge" tone="dark" zoom className="absolute inset-0" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgb(var(--brand-800))_0%,rgb(var(--brand-800)/.9)_50%,rgb(var(--brand-800)/.5)_100%)]" />
        <div className="relative grid items-center gap-8 p-8 sm:p-14 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="text-[30px] sm:text-[40px]">Vous ne savez pas quelle batterie choisir ?</h2>
            <p className="mt-4 max-w-xl text-[17px] text-white/75">Répondez à quelques questions sur votre voiture : notre diagnostic en ligne gratuit vous dit si la batterie est en cause et ce qu'il faut faire. Ou appelez un conseiller.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link to="/diagnostic" className="btn-primary h-14 flex-1 text-[16px]"><Stethoscope size={19} />Faire le diagnostic gratuit</Link>
            <a href={PHONE_HREF} className="btn h-14 flex-1 bg-white/10 text-[16px] text-white ring-1 ring-white/25 backdrop-blur hover:bg-white/20"><Phone size={18} /><span className="num">{PHONE}</span></a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="container-x grid gap-12 pb-10 lg:grid-cols-[1fr_1.6fr]">
      <div>
        <Words as="h2" text="Questions fréquentes" className="text-[34px] leading-[1.08] text-brand-700 sm:text-[44px]" />
        <p className="mt-3 text-[17px] text-ink/60">Une autre question ? <Link to="/contact" className="font-semibold text-brand-600 hover:underline">Écrivez-nous</Link>, on répond le jour même.</p>
        <div className="mt-8 hidden w-64 lg:block"><BatteryArt /></div>
      </div>
      <div className="divide-y divide-ink/10 rounded-[22px] bg-white px-6 shadow-soft ring-1 ring-ink/[.07]">
        {FAQ.map(([q, a], i) => <FaqItem key={q} q={q} a={a} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />)}
      </div>
    </section>
  );
}

export default function AmpereHome() {
  const { products, from } = useCatalog();
  const [stats, setStats] = useState(null);
  useEffect(() => { api.stats().then(setStats).catch(() => {}); }, []);
  return (
    <>
      <Hero />
      <Types from={from} />
      <Numbers models={stats?.models} stock={products.reduce((n, p) => n + (p.stock || 0), 0) || stats?.products} />
      <BestSellers products={products} />
      <PriceCompare from={from} dark />
      <Workshop />
      <HowItWorks />
      <Help />
      <Faq />
    </>
  );
}
