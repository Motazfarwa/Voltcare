import { Link } from "react-router-dom";
import { ArrowRight, BatteryCharging, Check, Home as HomeIcon, Scale, Stethoscope, Wrench } from "lucide-react";
import { PageHeader } from "../components/ui";

const SERVICES = [
  { icon: Stethoscope, title: "Diagnostic batterie", price: "Gratuit", points: ["Lecture des codes défaut", "Mesure de tension et résistance de chaque module", "Rapport d'état de santé (SoH) remis par email"], cta: ["/diagnostic", "Lancer le pré-diagnostic"] },
  { icon: Scale, title: "Équilibrage", price: "dès 149 €", points: ["Charge / décharge contrôlée module par module", "Récupère une partie de l'autonomie perdue", "Idéal pour un score « à surveiller »"], cta: ["/contact", "Prendre rendez-vous"] },
  { icon: Wrench, title: "Réparation", price: "400 – 1 200 €", points: ["Remplacement des seuls modules faibles", "Modules testés et appariés", "Garantie 12 à 24 mois"], cta: ["/contact", "Demander un devis"] },
  { icon: BatteryCharging, title: "Remplacement", price: "dès 990 €", points: ["Batterie reconditionnée ou neuve", "Reprise et recyclage de l'ancienne batterie", "Pose en atelier ou à domicile"], cta: ["/boutique", "Voir les batteries"] },
];

export default function Services() {
  return (
    <>
      <PageHeader chip="Services" title="Diagnostic, réparation," highlight="remplacement"
        subtitle="Une offre complète pour les batteries hybrides et électriques, toujours en commençant par le diagnostic gratuit." />
      <section className="container-x grid gap-6 py-16 md:grid-cols-2">
        {SERVICES.map(({ icon: Icon, title, price, points, cta }) => (
          <div key={title} className="card flex flex-col p-7">
            <div className="flex items-center justify-between">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon /></div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold">{price}</span>
            </div>
            <h2 className="mt-5 text-2xl font-bold">{title}</h2>
            <ul className="mt-4 space-y-2 text-slate-600">
              {points.map((p) => <li key={p} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-brand-500" />{p}</li>)}
            </ul>
            <Link to={cta[0]} className="btn-primary mt-6 self-start">{cta[1]} <ArrowRight size={16} /></Link>
          </div>
        ))}
      </section>
      <section className="container-x">
        <div className="card flex flex-col items-center gap-4 p-8 text-center md:flex-row md:text-left">
          <HomeIcon className="text-brand-600" size={36} />
          <div className="flex-1"><h3 className="text-xl font-bold">Intervention à domicile</h3><p className="text-slate-600">Véhicule immobilisé ? Nos techniciens habilités haute tension se déplacent selon votre zone.</p></div>
          <Link to="/contact" className="btn-ghost">Vérifier ma zone</Link>
        </div>
      </section>
    </>
  );
}
