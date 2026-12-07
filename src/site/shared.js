/* Data helpers shared by the Ampère and Cellia home pages. */
import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

/** Catalogue + the lowest price of each kind of battery, for "dès … €" labels. */
export function useCatalog() {
  const [products, setProducts] = useState([]);
  useEffect(() => { api.products({ sort: "popular" }).then((d) => setProducts(Array.isArray(d) ? d : d.items || [])).catch(() => {}); }, []);
  const from = useMemo(() => {
    const m = {};
    for (const p of products) if (m[p.category] == null || p.price < m[p.category]) m[p.category] = p.price;
    return m;
  }, [products]);
  return { products, from };
}

export const vehicleFromModel = (m) => ({
  id: m.id, slug: m.slug, label: `${m.brand.name} ${m.name}`, brand: m.brand.name, model: m.name,
  powertrain: m.powertrain, year_start: m.year_start, battery_kwh: m.battery_kwh,
});

export const POWERTRAIN = { HEV: "Hybride", PHEV: "Hybride rechargeable", BEV: "Électrique", MHEV: "Micro-hybride" };

export const FAQ = [
  ["Comment savoir quelle batterie il me faut ?", "Choisissez la marque et le modèle de votre voiture : nous n'affichons que les batteries compatibles. En cas de doute, appelez-nous avec votre carte grise, on vous répond en quelques minutes."],
  ["Quelle différence entre une batterie 12 V et une batterie hybride ?", "La batterie 12 V fait démarrer la voiture et alimente les équipements : toutes les voitures en ont une. La batterie hybride (ou haute tension) fait rouler le moteur électrique : seules les voitures hybrides et électriques en ont une."],
  ["Reconditionnée, c'est fiable ?", "Oui. Chaque module est testé, les modules faibles sont remplacés et la batterie est équilibrée avant la vente. Elle est garantie 24 mois, comme une pièce neuve, pour un prix bien plus bas."],
  ["Pouvez-vous poser la batterie ?", "Oui, en atelier sur rendez-vous. Vous pouvez aussi la recevoir chez vous ou chez votre garagiste."],
  ["Que faites-vous de mon ancienne batterie ?", "Nous la reprenons et la confions à une filière de recyclage agréée."],
];
