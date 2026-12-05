import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BatteryCharging, Bot, Clock, Leaf, PhoneCall, PiggyBank, Search, ShieldCheck, Stethoscope, Wrench } from "lucide-react";
import { api } from "../lib/api";
import { PHONE, PHONE_HREF } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import { CarIllustration } from "../components/ui";
import ProductCard from "../components/ProductCard";

function QuickSearch() {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  const { setVehicle } = useVehicle();
  const navigate = useNavigate();
  useEffect(() => {
    if (q.length < 2) { setRes([]); return; }
    const t = setTimeout(() => api.searchModels(q).then(setRes).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, [q]);
  const pick = (m) => {
    setVehicle({ id: m.id, slug: m.slug, label: `${m.brand.name} ${m.name}`, brand: m.brand.name, model: m.name, powertrain: m.powertrain, year_start: m.year_start, battery_kwh: m.battery_kwh });
    navigate(`/diagnostic?model=${m.id}`);
  };
  return (
    <div className="relative mt-6 max-w-md">
      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
      <input className="input py-3.5 pl-11 shadow-sm" placeholder="Ex : Prius III, Zoe, Model 3…" value={q} onChange={(e) => setQ(e.target.value)} />
      {res.length > 0 && (
        <div className="absolute z-10 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {res.map((m) => (
            <button key={m.id} onClick={() => pick(m)} className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-slate-50">
              <span><b>{m.brand.name}</b> {m.name}</span><span className="text-xs text-slate-500">{m.year_start}–{m.year_end ?? "auj."}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const FEATURES = [
  [Clock, "Diagnostic rapide", "Pré-diagnostic en ligne immédiat, mesure complète en atelier en ~2 minutes."],
  [PiggyBank, "Économies", "3 à 5 fois moins cher qu'un remplacement constructeur grâce à la réparation par module."],
  [ShieldCheck, "Garantie 24 mois", "Toutes nos réparations et batteries reconditionnées sont garanties."],
  [Leaf, "Éco-responsable", "Réparer plutôt que remplacer : moins de déchets, moins de lithium extrait."],
];

const SERVICES = [
  [Stethoscope, "Diagnostic batterie", "Lecture des codes, mesure de chaque module, rapport d'état de santé (SoH).", "/diagnostic"],
  [Wrench, "Réparation & équilibrage", "Remplacement des seuls modules faibles et équilibrage complet du pack.", "/services"],
  [BatteryCharging, "Batteries & remplacement", "Batteries reconditionnées, neuves, 12 V et recharge, avec pose.", "/boutique"],
];

export default function Home() {
  const { openSelector } = useVehicle();
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [guides, setGuides] = useState([]);

  useEffect(() => {
    api.stats().then(setStats).catch(() => {});
    api.products({ category: "hv_pack_reconditioned" }).then((p) => setProducts(p.slice(0, 3))).catch(() => {});
    api.guides().then((g) => setGuides(g.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-slate-50">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-brand-500/10 blur-3xl" />
        <div className="container-x grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <span className="chip">⚡ Spécialiste hybride & électrique</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-6xl">
              Obtenez un diagnostic <span className="text-gradient">gratuit</span> en moins de 2 minutes
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              Réparez votre batterie hybride ou électrique au lieu de la remplacer. Devis instantané, garantie 24 mois, et une équipe joignable 7j/7.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={openSelector} className="btn-primary px-6 py-4 text-base">Démarrer le diagnostic <ArrowRight size={18} /></button>
              <Link to="/boutique" className="btn-ghost px-6 py-4 text-base">Acheter une batterie</Link>
            </div>
            <QuickSearch />
          </div>
          <div className="relative">
            <div className="card relative overflow-hidden bg-gradient-to-br from-brand-50 to-white p-8 shadow-soft">
              <CarIllustration body="SUV" className="w-full" />
              <div className="absolute left-5 top-5 rounded-2xl bg-white/90 px-4 py-3 shadow-sm backdrop-blur">
                <div className="text-xs text-slate-500">Santé batterie</div>
                <div className="text-2xl font-extrabold text-brand-600">87 %</div>
              </div>
              <div className="absolute bottom-5 right-5 flex items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-white shadow-lg">
                <Bot size={18} className="text-brand-500" /><span className="text-sm">Agent IA en ligne 24h/24</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-brand-900 text-white">
        <div className="container-x grid grid-cols-2 gap-6 py-10 text-center md:grid-cols-4">
          {[[`${stats?.models ?? "50"}+`, "Modèles compatibles"], ["2 min", "Pour un devis"], ["100%", "Diagnostic gratuit"], ["24 mois", "De garantie"]].map(([v, l]) => (
            <div key={l}><div className="text-3xl font-extrabold sm:text-4xl">{v}</div><div className="mt-1 text-sm text-slate-400">{l}</div></div>
          ))}
        </div>
      </section>

      {/* HOW */}
      <section className="container-x py-20">
        <div className="text-center"><span className="chip">Comment ça marche</span><h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">3 étapes, <span className="text-gradient">zéro surprise</span></h2></div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[["Choisissez votre véhicule", "Marque, modèle, année : nous connaissons la batterie de chaque modèle."],
            ["Décrivez les symptômes", "Voyants, codes défaut, autonomie… notre moteur calcule un score de santé."],
            ["Recevez votre devis", "Fourchette de prix immédiate, puis diagnostic gratuit en atelier ou à domicile."]].map(([t, d], i) => (
            <div key={t} className="card p-6">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-500 font-bold text-white">{i + 1}</div>
              <h3 className="mt-4 text-lg font-bold">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="bg-white py-20">
        <div className="container-x">
          <div className="text-center"><span className="chip">Nos services</span><h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Tout pour votre <span className="text-gradient">batterie</span></h2></div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {SERVICES.map(([Icon, t, d, to]) => (
              <Link to={to} key={t} className="card group p-6 transition hover:-translate-y-1 hover:border-brand-500 hover:shadow-soft">
                <Icon className="text-brand-600" /><h3 className="mt-4 text-lg font-bold">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">En savoir plus <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="container-x py-20">
        <div className="text-center"><span className="chip">Pourquoi nous choisir</span><h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">La réparation, <span className="text-gradient">en mieux</span></h2></div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([Icon, t, d]) => (
            <div key={t} className="card p-6"><div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={20} /></div><h3 className="mt-4 font-bold">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></div>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      {products.length > 0 && (
        <section className="bg-white py-20">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><span className="chip">Boutique</span><h2 className="mt-3 text-3xl font-extrabold">Batteries reconditionnées</h2></div>
              <Link to="/boutique" className="btn-ghost">Toute la boutique <ArrowRight size={16} /></Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </div>
        </section>
      )}

      {/* AI PHONE */}
      <section className="container-x py-20">
        <div className="card grid items-center gap-8 overflow-hidden bg-gradient-to-br from-brand-900 to-brand-800 p-8 text-white md:grid-cols-2 md:p-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold"><Bot size={14} /> Nouveau</span>
            <h2 className="mt-4 text-3xl font-extrabold">Appelez-nous à toute heure : notre assistant IA décroche</h2>
            <p className="mt-3 text-slate-300">Il comprend votre panne, note votre véhicule et vos symptômes, puis transmet un résumé complet à un conseiller qui vous rappelle rapidement. Plus d'appel perdu, plus d'attente.</p>
            <a href={PHONE_HREF} className="btn mt-6 bg-white text-brand-800 hover:bg-brand-50"><PhoneCall size={18} /> {PHONE}</a>
          </div>
          <div className="space-y-3 text-sm">
            {[["agent", "Bonjour, comment puis-je vous aider ?"], ["caller", "Le voyant système hybride de ma Prius est allumé."], ["agent", "Je comprends. Quelle est l'année et le kilométrage du véhicule ?"]].map(([r, t], i) => (
              <div key={i} className={`flex ${r === "caller" ? "justify-end" : ""}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${r === "caller" ? "bg-brand-500" : "bg-white/10"}`}>{t}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GUIDES */}
      {guides.length > 0 && (
        <section className="container-x pb-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><span className="chip">Guides</span><h2 className="mt-3 text-3xl font-extrabold">Conseils d'experts</h2></div>
            <Link to="/guides" className="btn-ghost">Tous les guides <ArrowRight size={16} /></Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {guides.map((g) => (
              <Link key={g.id} to={`/guides/${g.slug}`} className="card p-6 transition hover:-translate-y-1 hover:shadow-soft">
                <span className="text-xs font-semibold uppercase text-brand-600">{g.category} · {g.read_minutes} min</span>
                <h3 className="mt-2 font-bold">{g.title}</h3><p className="mt-2 line-clamp-3 text-sm text-slate-600">{g.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="container-x pt-10">
        <div className="rounded-3xl bg-gradient-to-r from-brand-700 to-brand-500 p-10 text-center text-white shadow-soft">
          <h2 className="text-3xl font-extrabold">Prêt à redonner vie à votre batterie ?</h2>
          <p className="mt-2 opacity-90">Diagnostic gratuit et sans engagement.</p>
          <button onClick={openSelector} className="btn mt-6 bg-white text-brand-800 hover:bg-brand-50">Commencer maintenant <ArrowRight size={16} /></button>
        </div>
      </section>
    </>
  );
}
