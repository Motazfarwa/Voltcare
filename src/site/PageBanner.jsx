/* Inner-page header of the Ampère and Cellia websites: a photo for each page, words that rise,
   a breadcrumb and a floating animated illustration. */
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { Words } from "../components/motion";
import { SITE } from "./config";
import { PHOTOS } from "./photos";
import { BatteryArt, CarArt, ChargeArt, Photo, Sparks, WorkshopArt } from "./media";

const EASE = [0.2, 0.7, 0.2, 1];
const PAGES = [
  ["/boutique", PHOTOS.batteryBench, "battery", BatteryArt],
  ["/services", PHOTOS.lift, "workshop", WorkshopArt],
  ["/contact", PHOTOS.workshop, "car", CarArt],
  ["/diagnostic", PHOTOS.engineBay, "battery", BatteryArt],
  ["/codes-defaut", PHOTOS.evEngine, "charge", ChargeArt],
  ["/symptomes", PHOTOS.mechanic, "car", CarArt],
  ["/modeles", PHOTOS.road, "car", CarArt],
  ["/guides", PHOTOS.evCharging, "charge", ChargeArt],
  ["/suivi-commande", PHOTOS.whiteCar, "car", CarArt],
  ["/commande", PHOTOS.battery12v, "battery", BatteryArt],
];
const pick = (path) => PAGES.find(([p]) => path.startsWith(p)) || [path, PHOTOS.road, "car", CarArt];

function Crumbs({ chip, light }) {
  return (
    <motion.nav initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .5 }} aria-label="Fil d'Ariane"
      className={`flex items-center gap-1.5 text-[14px] font-medium ${light ? "text-white/70" : "text-ink/55"}`}>
      <Link to="/" className={light ? "hover:text-white" : "hover:text-brand-700"}>Accueil</Link>
      <ChevronRight size={14} />
      <span className={light ? "text-[#FFC400]" : "text-brand-700"}>{chip}</span>
    </motion.nav>
  );
}

export default function PageBanner({ chip, title, highlight, subtitle, children }) {
  const { pathname } = useLocation();
  const [, photo, art, Art] = pick(pathname);
  const text = `${title}${highlight ? ` ${highlight}` : ""}`;

  if (SITE.slug === "ampere") {
    return (
      <section className="relative overflow-hidden bg-brand-800 text-white">
        <Photo src={photo} alt="" art={art} tone="dark" zoom className="absolute inset-0" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgb(var(--brand-800))_0%,rgb(var(--brand-800)/.9)_45%,rgb(var(--brand-800)/.45)_100%)]" />
        <Sparks count={14} />
        <div className="container-x relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.4fr_1fr]">
          <div>
            {chip && <Crumbs chip={chip} light />}
            <Words text={text} className="mt-5 max-w-3xl text-[38px] leading-[1.06] sm:text-[54px]" />
            {subtitle && <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: EASE, delay: .35 }} className="mt-5 max-w-2xl text-[17.5px] leading-relaxed text-white/75">{subtitle}</motion.p>}
            {children && <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: EASE, delay: .5 }} className="mt-8">{children}</motion.div>}
          </div>
          <motion.div initial={{ opacity: 0, scale: .85, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1, ease: EASE, delay: .3 }}
            className="relative hidden lg:block">
            <div className="absolute inset-6 rounded-full bg-[#FFC400]/20 blur-3xl" />
            <div className="animate-floaty relative rounded-[28px] bg-white/10 p-8 ring-1 ring-white/15 backdrop-blur-md"><Art dark /></div>
          </motion.div>
        </div>
        <motion.div aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.2, ease: EASE, delay: .2 }} className="relative h-1.5 origin-left bg-[#FFC400]" />
      </section>
    );
  }

  // Cellia
  return (
    <section className="container-x pt-6">
      <div className="relative grid items-center gap-8 overflow-hidden rounded-[40px] bg-[radial-gradient(120%_120%_at_0%_0%,#DDF4EC_0%,#F4FBF8_60%,#FFFFFF_100%)] p-8 ring-1 ring-ink/[.05] sm:p-12 lg:grid-cols-[1.25fr_1fr]">
        <Sparks count={12} color="#2FC79A" />
        <div className="relative">
          {chip && <Crumbs chip={chip} />}
          <Words text={text} className="mt-5 max-w-2xl text-[38px] leading-[1.04] sm:text-[52px]" />
          {subtitle && <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: EASE, delay: .35 }} className="mt-5 max-w-xl text-[17.5px] leading-relaxed text-ink/60">{subtitle}</motion.p>}
          {children && <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: EASE, delay: .5 }} className="mt-8">{children}</motion.div>}
        </div>
        <motion.div initial={{ opacity: 0, x: 40, rotate: 3 }} animate={{ opacity: 1, x: 0, rotate: 0 }} transition={{ duration: 1, ease: EASE, delay: .25 }} className="relative hidden lg:block">
          <Photo src={photo} alt="" art={art} zoom className="aspect-[4/3] rounded-[32px] shadow-lift" />
          <div className="animate-floaty absolute -bottom-4 -left-6 w-40 rounded-[22px] bg-white p-3 shadow-lift"><Art /></div>
        </motion.div>
      </div>
    </section>
  );
}
