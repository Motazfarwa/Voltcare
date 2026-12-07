import { Link } from "react-router-dom";
import Logo from "../Logo";
import { SITE } from "../config";
import { EMAIL, PHONE, PHONE_HREF } from "../../lib/format";

const COLS = [
  ["Batteries", [["/boutique?category=battery_12v", "Batteries 12 V"], ["/boutique?category=hv_pack_reconditioned", "Batteries hybrides"], ["/boutique?category=hv_module", "Voitures électriques"], ["/boutique?category=charger", "Recharge"]]],
  ["Services", [["/services", "Pose et réparation"], ["/diagnostic", "Diagnostic gratuit"], ["/suivi-commande", "Suivre ma commande"], ["/contact", "Contact"]]],
  ["Conseils", [["/symptomes", "Symptômes de panne"], ["/codes-defaut", "Codes défaut"], ["/modeles", "Voitures compatibles"], ["/guides", "Guides"]]],
];

export default function CelliaFooter() {
  return (
    <footer className="relative z-10 mt-28 px-4 pb-4">
      <div className="mx-auto max-w-6xl rounded-[40px] bg-fog">
        <div className="grid gap-12 px-8 py-14 text-[15px] sm:px-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs leading-relaxed text-ink/60">{SITE.tagline}</p>
          </div>
          {COLS.map(([title, links]) => (
            <div key={title}>
              <h2 className="text-[18px] font-semibold">{title}</h2>
              <ul className="mt-4 space-y-2.5">
                {links.map(([to, label]) => <li key={to}><Link to={to} className="text-ink/65 hover:text-brand-700">{label}</Link></li>)}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="text-[18px] font-semibold">Nous écrire, nous appeler</h2>
            <a href={PHONE_HREF} className="num mt-4 block font-display whitespace-nowrap text-[20px] font-semibold text-brand-700">{PHONE}</a>
            <a href={`mailto:${EMAIL}`} className="mt-1 block text-ink/65 hover:text-brand-700">{EMAIL}</a>
            <p className="mt-3 text-ink/50">{SITE.hours}</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-ink/10 px-8 py-6 text-[13.5px] text-ink/45 sm:px-12">
          <span>© {new Date().getFullYear()} {SITE.name}. Tous droits réservés.</span>
          <span>Conseil gratuit et sans engagement</span>
        </div>
      </div>
    </footer>
  );
}
