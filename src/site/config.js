/* The three websites built from this codebase. Each one shares the same backend and database
   (the backend stores which site a customer came through, from the X-Site header).

   Run one site:   npm run dev            -> VoltCare        http://localhost:5173 (+ shared back-office /admin)
                   npm run dev:ampere     -> Ampère Atelier  http://localhost:5174
                   npm run dev:cellia     -> Cellia          http://localhost:5175
   The site is chosen by VITE_SITE (see .env.ampere, .env.cellia). Brand texts live here,
   colours / fonts / shapes in themes.css, page layout and home page in src/site/<slug>/. */

export const SITES = {
  voltcare: {
    slug: "voltcare",
    name: "VoltCare",
    title: "VoltCare – Batteries hybrides et électriques",
    tagline: "Diagnostic, réparation et vente de batteries pour véhicules hybrides et électriques.",
    phone: "+33 1 23 45 67 89",
    email: "contact@voltcare.fr",
    hours: "Atelier ouvert 7j/7.",
    assistant: "Assistant VoltCare",
    hasAdmin: true,
  },
  ampere: {
    slug: "ampere",
    name: "Ampère Atelier",
    title: "Ampère Atelier – Batteries auto : vente, pose et réparation",
    tagline: "Batteries pour voitures hybrides, électriques et classiques : vente, pose et réparation.",
    phone: "+33 1 99 00 12 34",
    email: "contact@ampere-atelier.fr",
    hours: "Lun–sam 8 h–19 h",
    assistant: "Conseiller Ampère",
    hasAdmin: false,
  },
  cellia: {
    slug: "cellia",
    name: "Cellia",
    title: "Cellia – La batterie de votre voiture, simplement",
    tagline: "Trouvez, achetez et faites poser la batterie de votre voiture, sans prise de tête.",
    phone: "+33 1 99 00 56 78",
    email: "bonjour@cellia.fr",
    hours: "Du lundi au samedi, 9 h–19 h",
    assistant: "Conseillère Cellia",
    hasAdmin: false,
  },
};

export const SITE = SITES[import.meta.env.VITE_SITE] || SITES.voltcare;
export const BACKOFFICE_URL = import.meta.env.VITE_BACKOFFICE_URL || "http://localhost:5173/admin";
