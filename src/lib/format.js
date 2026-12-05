export const PHONE = import.meta.env.VITE_PHONE_NUMBER || "+33 1 23 45 67 89";
export const PHONE_HREF = "tel:" + PHONE.replace(/\s/g, "");
export const EMAIL = import.meta.env.VITE_CONTACT_EMAIL || "contact@voltcare.fr";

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
  healthy: { label: "Batterie en bonne santé", color: "text-emerald-600", bg: "bg-emerald-50", ring: "#10b981" },
  monitor: { label: "À surveiller – équilibrage conseillé", color: "text-amber-600", bg: "bg-amber-50", ring: "#f59e0b" },
  repair: { label: "Réparation recommandée", color: "text-orange-600", bg: "bg-orange-50", ring: "#f97316" },
  replace: { label: "Remplacement conseillé", color: "text-rose-600", bg: "bg-rose-50", ring: "#e11d48" },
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

export const STATUS = {
  new: "Nouveau", contacted: "Contacté", booked: "RDV pris", closed: "Clôturé",
  pending: "En attente", confirmed: "Confirmée", scheduled: "Planifiée", completed: "Terminée", cancelled: "Annulée",
  in_progress: "En cours", transferred: "Transféré", failed: "Échoué",
};
