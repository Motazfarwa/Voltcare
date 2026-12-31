
/**
 * Après `vite build` : écrit une page HTML lisible pour chaque page publique de VoltCare,
 * plus robots.txt et sitemap.xml.
 *
 * Pourquoi : le site s'affiche en JavaScript. Google l'exécute, mais ChatGPT, Bing et les autres
 * robots d'IA lisent surtout le HTML brut. Chaque page reçoit donc son titre, sa description et
 * son vrai texte dans le HTML ; React remplace ce contenu dès qu'il démarre (rien ne change
 * pour les visiteurs).
 *
 * Les données (modèles, symptômes, codes, guides, produits) viennent de l'API publique du site.
 * Si elle ne répond pas pendant le build, les pages fixes sont quand même écrites.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const SITE = 'https://volt-care.fr';
const API = (process.env.SNAPSHOT_API || `${SITE}/api`).replace(/\/$/, '');
const NAME = 'VoltCare';
const PHONE = '+33 7 56 91 71 39';
const DIST = 'dist';
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cut = (s, n = 158) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trim()}…` : t; };

async function get(path) {
  try {
    const res = await fetch(`${API}${path}`, { headers: { 'X-Site': 'voltcare' }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    console.warn(`  (instantané) ${path} indisponible : ${e.message}`);
    return null;
  }
}

/** Markdown très simple (titres, listes, gras, paragraphes) → HTML. */
function md(text) {
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  const out = [];
  let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of String(text || '').split('\n')) {
    const l = raw.trim();
    if (!l) { close(); continue; }
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { close(); const h = Math.min(m[1].length + 1, 4); out.push(`<h${h}>${inline(m[2])}</h${h}>`); }
    else if ((m = l.match(/^(?:[-*]|\d+\.)\s+(.*)$/))) { const t = /^\d/.test(l) ? 'ol' : 'ul'; if (list !== t) { close(); out.push(`<${t}>`); list = t; } out.push(`<li>${inline(m[1])}</li>`); }
    else if (l.startsWith('|')) { /* tableaux : ignorés dans l'instantané */ }
    else { close(); out.push(`<p>${inline(l)}</p>`); }
  }
  close();
  return out.join('\n');
}

const NAV = `<nav><a href="/">Accueil</a> · <a href="/services">Services</a> · <a href="/boutique">Batteries</a> · <a href="/symptomes">Symptômes</a> · <a href="/codes-defaut">Codes défaut</a> · <a href="/modeles">Modèles</a> · <a href="/guides">Guides</a> · <a href="/contact">Contact</a> · <a href="/diagnostic">Demander un devis</a></nav>`;
const FOOT = `<footer><p>${NAME} – diagnostic, réparation, reconditionnement et vente de batteries pour véhicules hybrides et électriques. Téléphone : <a href="tel:+33756917139">${PHONE}</a>. Atelier ouvert 7j/7. Garantie jusqu'à 24 mois (12 ou 24 mois selon la batterie et l'intervention).</p></footer>`;

const ORG = {
  '@context': 'https://schema.org',
  '@type': 'AutomotiveBusiness',
  name: NAME,
  url: SITE,
  telephone: PHONE,
  description: 'Diagnostic, réparation, reconditionnement et vente de batteries pour véhicules hybrides et électriques.',
  areaServed: 'FR',
  openingHours: 'Mo-Su',
};

const FAQ = [
  ['Le diagnostic est-il vraiment gratuit ?', 'Oui, gratuit et sans engagement. En atelier il prend environ 2 minutes : lecture des codes défaut et mesure de chaque module. Vous recevez le rapport par email.'],
  ['Quelle est la garantie ?', "Garantie jusqu'à 24 mois : 12 ou 24 mois selon la batterie et l'intervention. La durée exacte est indiquée sur chaque produit, chaque service et sur votre devis."],
  ['Pouvez-vous venir chez moi ?', 'Oui, selon votre zone : nos techniciens habilités haute tension se déplacent. La pose est possible en atelier ou à domicile.'],
  ["J'ai un voyant allumé, puis-je encore rouler ?", "Cela dépend du code. En cas de voyant rouge, d'odeur de brûlé ou de fumée, arrêtez-vous et coupez le contact. Sinon, consultez la page Codes défaut."],
  ['Faut-il remplacer toute la batterie ?', 'Pas toujours : souvent, seuls les modules faibles sont changés puis la batterie est rééquilibrée. Le diagnostic indique la solution la plus adaptée : équilibrage, réparation ou remplacement.'],
];
const faqHtml = (items) => `<section><h2>Questions fréquentes</h2>${items.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>`;
const faqLd = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const crumbs = (list) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${SITE}${p}` })) });

const pages = [];
const page = (path, title, description, body, ld = [], priority = 0.6) => pages.push({ path, title, description: cut(description), body, ld, priority });

const [brands, symptoms, codes, guides, products] = await Promise.all([
  get('/api/brands'), get('/api/symptoms'), get('/api/fault-codes'), get('/api/guides'), get('/api/products?limit=200'),
]);
const models = [];
for (const b of brands || []) {
  const list = await get(`/api/brands/${b.slug}/models`);
  for (const m of list || []) models.push({ ...m, brandName: b.name });
}
const years = (m) => `${m.year_start || ''}${m.year_end ? `–${m.year_end}` : m.year_start ? '–aujourd’hui' : ''}`;

// ---------- Pages fixes ----------
page('/', 'VoltCare – Batterie hybride : diagnostic gratuit, réparation, reconditionnement',
  'Batterie hybride fatiguée ? Diagnostic gratuit en 2 minutes, réparation des modules, batteries reconditionnées garanties jusqu’à 24 mois, pose en atelier ou à domicile.',
  `<h1>Batterie hybride : diagnostic gratuit, réparation et remplacement</h1>
<p><strong>En bref :</strong> ${NAME} diagnostique, répare, reconditionne et remplace les batteries des véhicules hybrides et électriques. Diagnostic gratuit (environ 2 minutes en atelier), réparation des seuls modules faibles, batteries reconditionnées ou neuves, garantie jusqu'à 24 mois, pose en atelier ou à domicile selon votre zone. Atelier ouvert 7j/7. Téléphone : ${PHONE}.</p>
<h2>Nos solutions</h2>
<ul><li><strong>Diagnostic batterie</strong> : lecture des codes défaut, mesure de chaque module, rapport par email. Gratuit.</li>
<li><strong>Équilibrage</strong> : charge et décharge contrôlées pour récupérer de l'autonomie. Garantie 12 mois.</li>
<li><strong>Réparation</strong> : seuls les modules faibles sont changés, modules testés avant montage. Garantie 24 mois.</li>
<li><strong>Remplacement</strong> : batterie reconditionnée ou neuve, garantie 12 ou 24 mois selon la batterie, pose en atelier ou à domicile.</li></ul>
<h2>Véhicules pris en charge</h2>
<p>${(brands || []).length ? `${(brands || []).map((b) => esc(b.name)).join(', ')} : ${models.length} modèles hybrides et électriques référencés.` : 'Les hybrides et électriques des principales marques : Toyota, Lexus, Honda, Peugeot, Renault, Hyundai, Kia…'} <a href="/modeles">Voir tous les modèles</a>.</p>
${faqHtml(FAQ)}
<p><a href="/diagnostic">Demander un devis gratuit</a></p>`,
  [ORG, faqLd(FAQ)], 1.0);

page('/services', 'Services batterie hybride : diagnostic, équilibrage, réparation, remplacement – VoltCare',
  'Diagnostic gratuit, équilibrage, réparation des modules et remplacement de batterie hybride ou électrique, garantie jusqu’à 24 mois, en atelier ou à domicile.',
  `<h1>Nos services batterie hybride et électrique</h1>
<h2>Diagnostic batterie</h2><ul><li>Lecture des codes défaut</li><li>Mesure de chaque module</li><li>Rapport envoyé par email</li><li>Gratuit et sans engagement</li></ul>
<h2>Équilibrage</h2><ul><li>Charge et décharge contrôlées</li><li>Récupère de l'autonomie</li><li>Garantie 12 mois</li></ul>
<h2>Réparation</h2><ul><li>Seuls les modules faibles changent</li><li>Modules testés avant montage</li><li>Garantie 24 mois</li></ul>
<h2>Remplacement</h2><ul><li>Batterie reconditionnée ou neuve</li><li>Garantie 12 ou 24 mois selon la batterie</li><li>Pose en atelier ou à domicile</li></ul>
<p><a href="/diagnostic">Demander un devis</a></p>`,
  [ORG, crumbs([['Accueil', '/'], ['Services', '/services']])], 0.9);

page('/diagnostic', 'Demande de devis batterie hybride – VoltCare',
  'Décrivez votre véhicule et ses symptômes : estimation immédiate et devis gratuit pour la batterie de votre hybride ou électrique.',
  `<h1>Demande de devis et diagnostic</h1><p>Indiquez la marque, le modèle, l'année, le kilométrage et les symptômes de votre véhicule hybride ou électrique. Vous obtenez une première estimation, puis un technicien vous recontacte avec un devis précis. Gratuit et sans engagement.</p>`,
  [ORG], 0.8);

page('/contact', 'Contact – VoltCare', `Contactez VoltCare au ${PHONE} pour votre batterie hybride ou électrique : diagnostic, réparation, remplacement.`,
  `<h1>Contact</h1><p>Téléphone : <a href="tel:+33756917139">${PHONE}</a>. Atelier ouvert 7j/7. Écrivez-nous via le formulaire de contact pour une question, un devis ou un rendez-vous.</p>`,
  [ORG], 0.5);

// ---------- Symptômes ----------
if (symptoms?.length) {
  page('/symptomes', 'Symptômes d’une batterie hybride usée : voyants, perte d’autonomie, ventilateur – VoltCare',
    'Voyant système hybride, moteur thermique qui tourne plus souvent, consommation en hausse : les symptômes d’une batterie hybride fatiguée et que faire.',
    `<h1>Symptômes d'une batterie hybride fatiguée</h1>${symptoms.map((s) => `<h2>${esc(s.title)}</h2><p>${esc(s.description)}</p>${s.advice ? `<p><strong>Conseil :</strong> ${esc(s.advice)}</p>` : ''}`).join('\n')}<p><a href="/diagnostic">Faire diagnostiquer ma batterie</a></p>`,
    [crumbs([['Accueil', '/'], ['Symptômes', '/symptomes']])], 0.8);
}

// ---------- Codes défaut ----------
if (codes?.length) {
  page('/codes-defaut', 'Codes défaut batterie hybride (P0A80, P0A7F…) : signification et que faire – VoltCare',
    `Signification des codes défaut de batterie hybride (${codes.slice(0, 4).map((c) => c.code).join(', ')}…), causes possibles et action recommandée.`,
    `<h1>Codes défaut de batterie hybride</h1>${codes.map((c) => `<h2>${esc(c.code)} – ${esc(c.title)}</h2><p>${esc(c.description)}</p>${c.possible_causes?.length ? `<p><strong>Causes possibles :</strong> ${c.possible_causes.map(esc).join(' ; ')}.</p>` : ''}${c.recommended_action ? `<p><strong>Que faire :</strong> ${esc(c.recommended_action)}</p>` : ''}<p>${c.can_drive ? 'Rouler reste possible prudemment, en faisant contrôler rapidement.' : 'Évitez de rouler : faites contrôler le véhicule.'}</p>`).join('\n')}`,
    [crumbs([['Accueil', '/'], ['Codes défaut', '/codes-defaut']])], 0.8);
}

// ---------- Modèles ----------
if (models.length) {
  page('/modeles', 'Modèles hybrides et électriques pris en charge – VoltCare',
    `${models.length} modèles hybrides et électriques pris en charge : Toyota Prius, Yaris, Auris, C-HR, Lexus, Honda, Peugeot, Renault, Hyundai, Kia…`,
    `<h1>Modèles pris en charge</h1>${(brands || []).map((b) => { const l = models.filter((m) => m.brand_id === b.id); return l.length ? `<h2>${esc(b.name)}</h2><ul>${l.map((m) => `<li><a href="/modeles/${esc(m.slug)}">${esc(b.name)} ${esc(m.name)}</a> (${esc(years(m))})</li>`).join('')}</ul>` : ''; }).join('\n')}`,
    [crumbs([['Accueil', '/'], ['Modèles', '/modeles']])], 0.8);
  for (const m of models) {
    const full = `${m.brandName} ${m.name}`;
    const chem = m.battery_chemistry ? `batterie ${m.battery_chemistry}` : 'batterie haute tension';
    page(`/modeles/${m.slug}`, `Batterie ${full} (${years(m)}) : diagnostic, réparation, remplacement – VoltCare`,
      `Batterie hybride ${full} (${years(m)}, ${chem}${m.battery_voltage ? ` ${m.battery_voltage} V` : ''}) : diagnostic gratuit, réparation des modules, batterie reconditionnée garantie jusqu’à 24 mois.`,
      `<h1>Batterie ${esc(full)}</h1>
<p><strong>En bref :</strong> pour la ${esc(full)} (${esc(years(m))}), ${NAME} propose le diagnostic gratuit de la batterie, la réparation des modules faibles, l'équilibrage et le remplacement par une batterie reconditionnée ou neuve, avec une garantie de 12 ou 24 mois selon la batterie et l'intervention. Pose en atelier ou à domicile selon votre zone. Devis gratuit : ${PHONE}.</p>
<h2>Caractéristiques de la batterie</h2><ul>
${m.powertrain ? `<li>Motorisation : ${esc(m.powertrain)}</li>` : ''}${m.battery_chemistry ? `<li>Technologie : ${esc(m.battery_chemistry)}</li>` : ''}${m.battery_voltage ? `<li>Tension : ${esc(m.battery_voltage)} V</li>` : ''}${m.battery_kwh ? `<li>Capacité : ${esc(String(m.battery_kwh).replace('.', ','))} kWh</li>` : ''}${m.body_type ? `<li>Carrosserie : ${esc(m.body_type)}</li>` : ''}</ul>
<p><a href="/diagnostic">Demander un devis pour ma ${esc(full)}</a></p>`,
      [crumbs([['Accueil', '/'], ['Modèles', '/modeles'], [full, `/modeles/${m.slug}`]]), { '@context': 'https://schema.org', '@type': 'Service', serviceType: `Batterie hybride ${full}`, provider: { '@type': 'AutomotiveBusiness', name: NAME, url: SITE, telephone: PHONE }, areaServed: 'FR' }], 0.7);
  }
}

// ---------- Guides ----------
if (guides?.length) {
  page('/guides', 'Guides batterie hybride : conseils, entretien, réparation – VoltCare',
    'Nos guides pour comprendre, entretenir et réparer la batterie de votre véhicule hybride ou électrique.',
    `<h1>Guides batterie hybride</h1><ul>${guides.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a> – ${esc(g.excerpt)}</li>`).join('')}</ul>`,
    [crumbs([['Accueil', '/'], ['Guides', '/guides']])], 0.7);
  for (const g of guides) {
    const full = (await get(`/api/guides/${g.slug}`)) || g;
    page(`/guides/${g.slug}`, `${g.title} – VoltCare`, g.excerpt,
      `<article><h1>${esc(g.title)}</h1><p>${esc(g.excerpt)}</p>${md(full.content)}</article>`,
      [crumbs([['Accueil', '/'], ['Guides', '/guides'], [g.title, `/guides/${g.slug}`]]),
        { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.excerpt, datePublished: g.published_at, author: { '@type': 'Organization', name: NAME }, publisher: { '@type': 'Organization', name: NAME } }], 0.7);
  }
}

// ---------- Boutique (sans prix) ----------
if (products?.length) {
  const live = products.filter((p) => p.is_active !== false);
  page('/boutique', 'Batteries hybrides reconditionnées et neuves – VoltCare',
    'Batteries hybrides reconditionnées et neuves, modules, batteries 12 V : prix sur devis, garantie 12 ou 24 mois, pose en atelier ou à domicile.',
    `<h1>Batteries pour véhicules hybrides et électriques</h1><ul>${live.map((p) => `<li><a href="/boutique/${esc(p.slug)}">${esc(p.name)}</a> – ${esc(p.short_description)}${p.warranty_months ? ` Garantie ${p.warranty_months} mois.` : ''}</li>`).join('')}</ul><p>Prix sur devis.</p>`,
    [crumbs([['Accueil', '/'], ['Boutique', '/boutique']])], 0.7);
  for (const p of live) {
    page(`/boutique/${p.slug}`, `${p.name} – VoltCare`, `${p.short_description} ${p.warranty_months ? `Garantie ${p.warranty_months} mois.` : ''} Prix sur devis.`,
      `<h1>${esc(p.name)}</h1>${md(p.description || p.short_description)}<ul>${p.capacity ? `<li>Capacité : ${esc(p.capacity)}</li>` : ''}${p.voltage ? `<li>Tension : ${esc(p.voltage)}</li>` : ''}${p.warranty_months ? `<li>Garantie : ${p.warranty_months} mois</li>` : ''}</ul><p>Prix sur devis. <a href="/diagnostic">Demander un devis</a></p>`,
      [crumbs([['Accueil', '/'], ['Boutique', '/boutique'], [p.name, `/boutique/${p.slug}`]])], 0.6);
  }
}

// ---------- Écriture ----------
const shell = await readFile(join(DIST, 'index.html'), 'utf8');
const head = (p) => {
  const url = `${SITE}${p.path}`;
  return [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" /><meta property="og:site_name" content="${NAME}" />`,
    `<meta property="og:title" content="${esc(p.title)}" /><meta property="og:description" content="${esc(p.description)}" /><meta property="og:url" content="${url}" />`,
    ...p.ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
};

for (const p of pages) {
  let html = shell
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `    ${head(p)}\n  </head>`)
    .replace('</head>', '    <style>.snapshot{max-width:860px;margin:0 auto;padding:24px 16px;font:16px/1.6 system-ui,sans-serif;color:#0e1628}.snapshot nav{font-size:14px;margin-bottom:24px}.snapshot a{color:#2340e6}</style>\n  </head>')
    .replace('<div id="root"></div>', `<div id="root"><div class="snapshot">${NAV}<main>${p.body}</main>${FOOT}</div></div>`);
  const file = p.path === '/' ? join(DIST, 'index.html') : join(DIST, p.path.slice(1), 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

await writeFile(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${TODAY}</lastmod><priority>${p.priority.toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`);

await writeFile(join(DIST, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /admin
Disallow: /commande
Disallow: /merci
Disallow: /diagnostic/
Disallow: /suivi-commande

Sitemap: ${SITE}/sitemap.xml
`);

console.log(`Instantanés : ${pages.length} pages lisibles par les robots, sitemap.xml et robots.txt écrits.`);
