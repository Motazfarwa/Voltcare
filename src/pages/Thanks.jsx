import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, ClipboardCheck, PhoneCall, Wrench } from "lucide-react";

/** Page affichée après une demande envoyée (adresse : /merci). Sert aussi de page de conversion Google Ads. */

const TEXTS = {
  contact: { badge: "Demande envoyée", title: "votre demande a bien été enregistrée", lead: "Un conseiller de l'atelier l'étudie et revient vers vous très rapidement." },
  diagnostic: { badge: "Demande de diagnostic envoyée", title: "votre demande de diagnostic est enregistrée", lead: "Un conseiller vous rappelle très rapidement pour fixer votre diagnostic." },
  rappel: { badge: "Rappel demandé", title: "votre demande de rappel est enregistrée", lead: "Un conseiller vous rappelle très rapidement pour parler de votre diagnostic." },
  commande: { badge: "Commande enregistrée", title: "votre commande a bien été enregistrée", lead: "Un conseiller vous contacte pour confirmer la compatibilité avant tout paiement." },
};

const STEPS = [
  { Icon: ClipboardCheck, title: "Étude de votre demande", text: "Nous vérifions votre véhicule et la compatibilité de la batterie." },
  { Icon: PhoneCall, title: "Prise de contact", text: "Un conseiller vous rappelle ou vous écrit très rapidement." },
  { Icon: Wrench, title: "Solution claire", text: "Prix, délai et garantie indiqués avant de vous engager." },
];

export default function Thanks() {
  const location = useLocation();
  const ref = new URLSearchParams(location.search).get("ref");
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem("thanks") || "null"); } catch { /* stockage bloqué */ }
  const state = { ...(saved && (!ref || saved.reference === ref) ? saved : {}), ...(location.state || {}), ...(ref ? { reference: ref } : {}) };

  // Page de remerciement : jamais indexée par Google.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
  const t = TEXTS[state?.kind] || TEXTS.contact;
  const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const rows = [
    state?.reference && ["Référence", state.reference],
    state?.vehicle && ["Véhicule", state.vehicle],
    state?.estimate && ["Estimation indicative", state.estimate],
    state?.total && ["Total", state.total],
    ["Date", date],
  ].filter(Boolean);

  return (
    <section className="container-x py-14 sm:py-20">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-[28px] border border-ink/[.08] bg-white shadow-soft">
        <div className="bg-gradient-to-b from-brand-50 to-white px-6 pb-8 pt-10 text-center sm:px-12">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand-600 text-white shadow-glow">
            <CheckCircle2 size={40} />
          </div>
          <span className="mt-6 inline-block text-xs font-bold uppercase tracking-[.12em] text-brand-600">{t.badge}</span>
          <h1 className="mx-auto mt-2 max-w-2xl text-[28px] font-bold leading-tight sm:text-[36px]">
            Merci{state?.firstName ? ` ${state.firstName}` : ""}, {t.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-ink/65">{t.lead}</p>
        </div>

        <div className="px-6 pb-10 sm:px-12">
          <dl className="grid gap-3 sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-ink/[.08] bg-fog px-5 py-4">
                <dt className="text-xs text-ink/55">{k}</dt>
                <dd className="mt-1 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 text-xl font-semibold">Les prochaines étapes</h2>
          <ol className="mt-4 grid gap-4">
            {STEPS.map(({ Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={20} /></span>
                <div><b className="block">{title}</b><span className="text-sm text-ink/65">{text}</span></div>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/" className="btn-primary">Retour à l'accueil</Link>
            {state?.kind === "commande" && state?.reference
              ? <Link to={`/suivi-commande?ref=${state.reference}`} className="btn-ghost">Suivre ma commande</Link>
              : <Link to="/boutique" className="btn-ghost">Voir la boutique</Link>}
            <Link to="/guides" className="btn-ghost">Nos guides</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
