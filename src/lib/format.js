import { SITE } from "../site/config";

export const PHONE = import.meta.env.VITE_PHONE_NUMBER || SITE.phone;
export const PHONE_HREF = "tel:" + PHONE.replace(/\s/g, "");
export const EMAIL = import.meta.env.VITE_CONTACT_EMAIL || SITE.email;

export const eur = (n) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n || 0);

export const date = (d) =>
  d ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d)) : "—";

export const duration = (s) => (s ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s` : "—");

export const years = (m) => `${m.year_start} – ${m.year_end ?? "présent"}`;

export const POWERTRAIN = {
  HEV: "Hybride",
  PHEV: "Hybride rechargeable",
  EV: "100 % électrique",
  MHEV: "Micro-hybride",
};

export const CATEGORY = {
  hv_pack_reconditioned: "Batterie HT reconditionnée",
  hv_pack_new: "Batterie HT neuve",
  hv_module: "Modules",
  battery_12v: "Batteries 12 V",
  charger: "Recharge",
  accessory: "Accessoires",
};

export const VERDICT = {
  healthy: { label: "Batterie en bonne santé", color: "text-cell", bg: "bg-cell/10", ring: "#22A06B" },
  monitor: { label: "À surveiller, équilibrage conseillé", color: "text-[#8a6a00]", bg: "bg-volt/25", ring: "#FFD23F" },
  repair: { label: "Réparation recommandée", color: "text-[#b5521c]", bg: "bg-[#E5722B]/10", ring: "#E5722B" },
  replace: { label: "Remplacement conseillé", color: "text-alert", bg: "bg-alert/10", ring: "#E5482B" },
};

export const SERVICE = {
  diagnostic: "Contrôle préventif gratuit",
  equilibrage: "Équilibrage des modules",
  reparation: "Réparation (remplacement des modules faibles)",
  remplacement: "Batterie reconditionnée ou neuve",
};

export const INTENT = {
  diagnostic: "Diagnostic", reparation: "Réparation", remplacement: "Remplacement",
  achat_batterie: "Achat batterie", devis: "Devis", rendez_vous: "Rendez-vous",
  suivi_commande: "Suivi commande", reclamation: "Réclamation", information: "Information", autre: "Autre",
};

export const OUTCOME = {
  rdv_pris: "Rendez-vous pris", devis_a_envoyer: "Devis à envoyer", a_rappeler: "À rappeler", vente: "Vente conclue",
  information_donnee: "Information donnée", perdu: "Client perdu", message_vocal: "Message vocal", appel_manque: "Appel manqué",
};
export const SPEAKER = { caller: "Client", employee: "Conseiller", agent: "Assistant IA" };
export const mmss = (s) => (s == null ? "" : `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`);

export const URGENCY = { high: "Haute", medium: "Moyenne", low: "Faible" };
export const SENTIMENT = { positive: "Positif", neutral: "Neutre", negative: "Négatif" };

export const STATUS = {
  new: "Nouveau", contacted: "Contacté", booked: "RDV pris", closed: "Clôturé",
  pending: "En attente", confirmed: "Confirmée", scheduled: "Planifiée", completed: "Terminée", cancelled: "Annulée",
  in_progress: "En cours", transferred: "Transféré", failed: "Échoué", voicemail: "Message vocal", missed: "Manqué",
};

// ---- back office
export const eur2 = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n || 0);
export const day = (d) => (d ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d)) : "—");
export const hm = (d) => new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(d));
export const ago = (d) => {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 7) return `il y a ${Math.floor(s / 86400)} j`;
  return day(d);
};
export const LEAD_STATUS = {
  nouveau: { label: "Nouveau", cls: "bg-brand-50 text-brand-700" },
  contacte: { label: "Contacté", cls: "bg-sky-50 text-sky-700" },
  devis_envoye: { label: "Devis envoyé", cls: "bg-amber-50 text-amber-700" },
  gagne: { label: "Gagné", cls: "bg-emerald-50 text-emerald-700" },
  perdu: { label: "Perdu", cls: "bg-slate-100 text-slate-500" },
};
export const LEAD_SOURCE = {
  google_ads: "Google Ads", site_diagnostic: "Diagnostic en ligne", contact: "Formulaire", appel: "Appel entrant",
  boutique: "Boutique", assistant: "Assistant web", recommandation: "Recommandation", autre: "Autre",
};
export const DOC_STATUS = {
  brouillon: { label: "Brouillon", cls: "bg-slate-100 text-slate-600" },
  envoye: { label: "Envoyé", cls: "bg-sky-50 text-sky-700" },
  accepte: { label: "Accepté", cls: "bg-emerald-50 text-emerald-700" },
  refuse: { label: "Refusé", cls: "bg-rose-50 text-rose-600" },
  payee: { label: "Payée", cls: "bg-emerald-50 text-emerald-700" },
};
export const APPT_KIND = {
  diagnostic: { label: "Diagnostic", cls: "bg-brand-50 text-brand-700 ring-brand-600/20", dot: "bg-brand-600" },
  pose: { label: "Pose batterie", cls: "bg-emerald-50 text-emerald-800 ring-emerald-600/20", dot: "bg-emerald-500" },
  reparation: { label: "Réparation", cls: "bg-amber-50 text-amber-800 ring-amber-500/25", dot: "bg-amber-500" },
  rappel: { label: "Rappel client", cls: "bg-sky-50 text-sky-800 ring-sky-500/20", dot: "bg-sky-500" },
};
export const EXPENSE_CAT = { pieces: "Pièces & modules", salaires: "Salaires", loyer: "Loyer atelier", marketing: "Marketing", outillage: "Outillage", logiciels: "Logiciels", transport: "Transport" };
