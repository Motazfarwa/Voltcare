import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BatteryCharging, Check, Gauge, MapPin, Stethoscope, Wrench } from "lucide-react";
import { PageHeader } from "../components/ui";
import { PHOTOS } from "../site/photos";
import { Photo, Sparks } from "../site/media";

const EASE = [0.2, 0.7, 0.2, 1];
const SERVICES = [
  { icon: Stethoscope, photo: PHOTOS.engineBay, art: "battery", title: "Diagnostic batterie", price: "Gratuit", points: ["Lecture des codes défaut", "Mesure de chaque module", "Rapport envoyé par email"], cta: ["/diagnostic", "Lancer le diagnostic"] },
  { icon: Gauge, photo: PHOTOS.batteryBench, art: "battery", title: "Équilibrage", price: "Dès 149 €", points: ["Charge et décharge contrôlées", "Récupère de l'autonomie", "Conseillé si la batterie faiblit"], cta: ["/contact", "Prendre rendez-vous"] },
  { icon: Wrench, photo: PHOTOS.lift, art: "workshop", title: "Réparation", price: "400 – 1 200 €", points: ["Seuls les modules faibles changent", "Modules testés avant montage", "Garantie de 12 à 24 mois"], cta: ["/contact", "Demander un devis"] },
  { icon: BatteryCharging, photo: PHOTOS.hybridBadge, art: "car", title: "Remplacement", price: "Dès 990 €", points: ["Batterie reconditionnée ou neuve", "Ancienne batterie recyclée", "Pose en atelier ou à domicile"], cta: ["/boutique", "Voir les batteries"] },
];
const STEPS = ["Vous réservez en ligne ou par téléphone", "On teste la batterie devant vous", "On vous donne un prix clair, sans surprise", "On répare ou on remplace, puis essai sur route"];

export default function Services() {
  return (
    <>
      <PageHeader chip="Services" title="Diagnostic, réparation, remplacement"
        subtitle="Tout pour la batterie de votre voiture, du test gratuit à la pose. Des prix affichés à l'avance." />

      <section className="container-x py-20">
        <div className="grid gap-7 md:grid-cols-2">
          {SERVICES.map((s, i) => (
            <motion.article key={s.title} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: .8, ease: EASE, delay: (i % 2) * .12 }}
              className="group overflow-hidden rounded-panel bg-surface shadow-soft ring-1 ring-ink/[.06] transition duration-500 hover:-translate-y-2 hover:shadow-lift">
              <Photo src={s.photo} alt={s.title} art={s.art} className="aspect-[16/8]" imgClassName="group-hover:scale-110">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <span className="absolute left-5 top-5 grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand-600 shadow-lift transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110"><s.icon size={22} /></span>
                <span className="num absolute bottom-5 right-5 rounded-full bg-white px-4 py-1.5 text-[15px] font-bold text-ink shadow">{s.price}</span>
                <h2 className="absolute bottom-5 left-5 text-[28px] font-bold text-white">{s.title}</h2>
              </Photo>
              <div className="p-6 sm:p-7">
                <ul className="space-y-2.5 text-[16px] text-ink/80">
                  {s.points.map((p, j) => (
                    <motion.li key={p} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: .3 + j * .08 }} className="flex gap-2.5">
                      <Check size={19} className="mt-0.5 shrink-0 text-cell" />{p}
                    </motion.li>
                  ))}
                </ul>
                <Link to={s.cta[0]} className="btn-primary mt-7">{s.cta[1]} <ArrowRight size={17} className="transition group-hover:translate-x-1" /></Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="bg-fog py-20">
        <div className="container-x">
          <h2 className="text-center text-[32px] font-bold sm:text-[40px]">Comment se passe un rendez-vous</h2>
          <div className="relative mx-auto mt-14 max-w-3xl">
            <motion.div aria-hidden="true" initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EASE }}
              className="absolute bottom-6 left-[27px] top-6 w-[3px] origin-top rounded-full bg-brand-600/30" />
            <ol className="space-y-6">
              {STEPS.map((t, i) => (
                <motion.li key={t} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: .6, ease: EASE, delay: i * .15 }}
                  className="relative flex items-center gap-5">
                  <span className="num relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-600 text-[20px] font-bold text-white shadow-glow">{i + 1}</span>
                  <span className="flex-1 rounded-2xl bg-surface px-6 py-5 text-[17px] font-semibold shadow-soft ring-1 ring-ink/[.05]">{t}</span>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <motion.div initial={{ opacity: 0, scale: .96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE }}
          className="relative overflow-hidden rounded-panel bg-brand-700 text-white">
          <Photo src={PHOTOS.underCar} alt="" art="workshop" tone="dark" zoom className="absolute inset-0 opacity-50" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-brand-800 via-brand-800/85 to-brand-800/40" />
          <Sparks count={12} />
          <div className="relative p-10 sm:p-14 md:flex md:items-center md:justify-between md:gap-8">
            <div>
              <h3 className="flex items-center gap-3 text-[30px] font-bold"><MapPin className="text-[#FFC400]" /> Voiture immobilisée ?</h3>
              <p className="mt-3 max-w-xl text-[17px] text-white/75">Nos techniciens habilités haute tension se déplacent à domicile, selon votre zone.</p>
            </div>
            <Link to="/contact" className="btn-primary mt-6 shrink-0 md:mt-0">Vérifier ma zone <ArrowRight size={17} /></Link>
          </div>
        </motion.div>
      </section>
    </>
  );
}
