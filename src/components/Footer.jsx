import { Link } from "react-router-dom";
import { Mail, Phone, Clock } from "lucide-react";
import { Logo } from "./ui";
import { EMAIL, PHONE, PHONE_HREF } from "../lib/format";

export default function Footer() {
  return (
    <footer className="mt-20 bg-brand-900 text-slate-300">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo light />
          <p className="mt-4 text-sm leading-6 text-slate-400">
            Diagnostic, réparation et vente de batteries pour véhicules hybrides et électriques. Réparer plutôt que remplacer.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Services</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/diagnostic" className="hover:text-white">Diagnostic gratuit</Link></li>
            <li><Link to="/services" className="hover:text-white">Réparation & équilibrage</Link></li>
            <li><Link to="/boutique" className="hover:text-white">Batteries reconditionnées</Link></li>
            <li><Link to="/boutique?category=battery_12v" className="hover:text-white">Batteries 12 V</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Ressources</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/symptomes" className="hover:text-white">Symptômes</Link></li>
            <li><Link to="/codes-defaut" className="hover:text-white">Codes défaut</Link></li>
            <li><Link to="/guides" className="hover:text-white">Guides</Link></li>
            <li><Link to="/suivi-commande" className="hover:text-white">Suivre ma commande</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li><a href={PHONE_HREF} className="flex items-center gap-2 hover:text-white"><Phone size={14} /> {PHONE}</a></li>
            <li><a href={`mailto:${EMAIL}`} className="flex items-center gap-2 hover:text-white"><Mail size={14} /> {EMAIL}</a></li>
            <li className="flex items-center gap-2"><Clock size={14} /> 7j/7 · assistant IA 24h/24</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap justify-between gap-2 py-5 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} VoltCare. Tous droits réservés.</span>
          <Link to="/admin" className="hover:text-white">Espace gérant</Link>
        </div>
      </div>
    </footer>
  );
}
