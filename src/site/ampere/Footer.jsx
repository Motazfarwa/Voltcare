import { Link } from "react-router-dom";
import { CreditCard, Recycle, ShieldCheck, Truck } from "lucide-react";
import Logo from "../Logo";
import { SITE } from "../config";
import { EMAIL, PHONE, PHONE_HREF } from "../../lib/format";

const COLS = [
  ["Batteries", [["/boutique?category=hv_pack_reconditioned", "Batteries hybrides"], ["/boutique?category=hv_pack_new", "Batteries hybrides neuves"], ["/boutique?category=battery_12v", "Batteries 12 V"], ["/boutique?category=hv_module", "Modules"], ["/boutique?category=charger", "Recharge"]]],
  ["Services", [["/services", "Pose et réparation"], ["/diagnostic", "Diagnostic gratuit"], ["/modeles", "Voitures compatibles"], ["/codes-defaut", "Codes défaut"]]],
  ["Aide", [["/contact", "Nous contacter"], ["/suivi-commande", "Suivre ma commande"], ["/guides", "Conseils"], ["/symptomes", "Symptômes de panne"]]],
];

export default function AmpereFooter() {
  return (
    <footer className="relative z-10 mt-24 bg-brand-700 text-white/70">
      <div className="border-b border-white/10">
        <div className="container-x grid gap-6 py-8 text-[14.5px] sm:grid-cols-2 lg:grid-cols-4">
          {[[Truck, "Livraison en 48 h"], [ShieldCheck, "Garantie jusqu'à 24 mois"], [CreditCard, "Paiement sécurisé"], [Recycle, "Reprise de l'ancienne batterie"]].map(([I, t]) => (
            <span key={t} className="flex items-center gap-3 font-semibold text-white"><I size={22} className="text-[#FFC400]" />{t}</span>
          ))}
        </div>
      </div>
      <div className="container-x grid gap-12 py-14 text-[14.5px] md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs leading-relaxed">{SITE.tagline}</p>
          <a href={PHONE_HREF} className="num mt-6 block text-[24px] font-extrabold text-[#FFC400]">{PHONE}</a>
          <p className="mt-1">{SITE.hours}</p>
          <a href={`mailto:${EMAIL}`} className="mt-1 block hover:text-white">{EMAIL}</a>
        </div>
        {COLS.map(([title, links]) => (
          <div key={title}>
            <h2 className="text-[16px] font-bold text-white">{title}</h2>
            <ul className="mt-4 space-y-2.5">
              {links.map(([to, label]) => <li key={to}><Link to={to} className="hover:text-white">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-x py-5 text-[13px] text-white/50">© {new Date().getFullYear()} {SITE.name}. Tous droits réservés.</div>
      </div>
    </footer>
  );
}
