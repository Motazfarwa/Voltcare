import { Link } from "react-router-dom";
import { Logo } from "./ui";
import { EMAIL, PHONE, PHONE_HREF } from "../lib/format";

const COLS = [
  ["Services", [["/diagnostic", "Diagnostic gratuit"], ["/services", "Réparation et équilibrage"], ["/boutique?category=hv_pack_reconditioned", "Batteries reconditionnées"], ["/boutique?category=battery_12v", "Batteries 12 V"]]],
  ["Ressources", [["/symptomes", "Symptômes"], ["/codes-defaut", "Codes défaut"], ["/modeles", "Modèles compatibles"], ["/guides", "Guides"], ["/suivi-commande", "Suivre ma commande"]]],
];

export default function Footer() {
  return (
    <footer className="relative z-10 mt-32 overflow-hidden border-t border-ink/[.06] bg-white">
      <div className="container-x grid gap-12 py-16 text-[14px] md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs leading-relaxed text-ink/50">Diagnostic, réparation et vente de batteries pour véhicules hybrides et électriques.</p>
        </div>
        {COLS.map(([title, links]) => (
          <div key={title}>
            <h2 className="font-sans text-[13px] font-semibold uppercase tracking-[.12em] text-ink/40">{title}</h2>
            <ul className="mt-4 space-y-2.5">
              {links.map(([to, label]) => <li key={to}><Link to={to} className="text-ink/65 transition-colors hover:text-brand-600">{label}</Link></li>)}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="font-sans text-[13px] font-semibold uppercase tracking-[.12em] text-ink/40">Nous joindre</h2>
          <a href={PHONE_HREF} className="num mt-4 block font-display text-[20px] font-semibold hover:text-brand-600">{PHONE}</a>
          <a href={`mailto:${EMAIL}`} className="mt-1 block text-ink/65 hover:text-brand-600">{EMAIL}</a>
          <p className="mt-3 text-ink/45">Atelier ouvert 7j/7.</p>
        </div>
      </div>
      <div className="pointer-events-none select-none text-center font-display text-[18vw] font-bold leading-[.8] tracking-[-0.05em] text-transparent [-webkit-text-stroke:1px_rgba(15,23,41,.07)]" aria-hidden="true">
        VOLTCARE
      </div>
      <div className="container-x flex flex-wrap justify-between gap-2 border-t border-ink/[.08] py-6 text-[13px] text-ink/40">
        <span>© {new Date().getFullYear()} VoltCare</span>
        <Link to="/admin" className="hover:text-ink">Espace gérant</Link>
      </div>
    </footer>
  );
}
