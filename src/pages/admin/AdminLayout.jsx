import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3, Bell, CalendarDays, Car, ChevronDown, ExternalLink, FileText, Inbox, LayoutDashboard, LogOut, Menu,
  MessagesSquare, Package, Phone, PhoneCall, Plus, Search, Settings, ShoppingCart, Users, Wallet, X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Logo } from "../../components/ui";
import { Avatar } from "../../components/admin/kit";
import PhoneDock, { PhoneStatus } from "../../components/admin/PhoneDock";
import { PhoneProvider } from "../../context/PhoneContext";
import { bo } from "../../lib/api";
import { SITE_STYLE, SiteFilterProvider, useSiteFilter } from "../../context/SiteFilterContext";

const GROUPS = [
  ["Pilotage", [["/admin", "Tableau de bord", LayoutDashboard, true], ["/admin/analytique", "Analytique", BarChart3]]],
  ["Clients", [["/admin/telephone", "Téléphone", Phone], ["/admin/leads", "Leads", Users], ["/admin/appels", "Appels IA", PhoneCall], ["/admin/chat", "Chat du site", MessagesSquare], ["/admin/mail", "Boîte mail", Inbox]]],
  ["Ventes", [["/admin/documents", "Devis & factures", FileText], ["/admin/commandes", "Commandes", ShoppingCart], ["/admin/calendrier", "Calendrier", CalendarDays]]],
  ["Gestion", [["/admin/finances", "Finances", Wallet], ["/admin/produits", "Produits & stock", Package], ["/admin/vehicules", "Véhicules", Car]]],
];

function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  return (
    <aside className="flex h-full flex-col bg-white px-3 py-5">
      <div className="flex items-center justify-between px-3">
        <Link to="/admin" onClick={onNavigate}><Logo /></Link>
        <span className="rounded-md bg-ink/[.05] px-1.5 py-0.5 text-[11px] font-bold text-ink/50">Admin</span>
      </div>
      <nav className="mt-7 flex-1 space-y-6 overflow-y-auto px-1">
        {GROUPS.map(([g, items]) => (
          <div key={g}>
            <p className="px-3 pb-1.5 text-[12px] font-semibold text-ink/40">{g}</p>
            <div className="space-y-0.5">
              {items.map(([to, label, Icon, end]) => (
                <NavLink key={to} to={to} end={end} onClick={onNavigate}
                  className={({ isActive }) => `group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] font-medium transition ${isActive ? "text-brand-700" : "text-ink/65 hover:bg-ink/[.035] hover:text-ink"}`}>
                  {({ isActive }) => (<>
                    {isActive && <motion.span layoutId="side-active" className="absolute inset-0 rounded-xl bg-brand-50 ring-1 ring-brand-600/10" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                    <Icon size={18} className="relative" strokeWidth={isActive ? 2.3 : 1.9} />
                    <span className="relative">{label}</span>
                  </>)}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="mt-4 space-y-0.5 border-t border-ink/[.06] px-1 pt-4">
        <NavLink to="/admin/parametres" onClick={onNavigate} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] font-medium ${isActive ? "bg-brand-50 text-brand-700" : "text-ink/65 hover:bg-ink/[.035]"}`}><Settings size={18} /> Paramètres</NavLink>
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] font-medium text-ink/65 hover:bg-ink/[.035]"><ExternalLink size={18} /> Voir le site</a>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[14px] font-medium text-ink/65 hover:bg-rose-50 hover:text-rose-600"><LogOut size={18} /> Déconnexion</button>
        <div className="truncate px-3 pt-2 text-[12px] text-ink/40">{user?.email}</div>
      </div>
    </aside>
  );
}

function GlobalSearch() {
  const [q, setQ] = useState("");
  const [res, setRes] = useState(null);
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const ref = useRef(null);
  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return; }
    const t = setTimeout(() => bo.search(q).then(setRes).catch(() => {}), 180);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); ref.current?.focus(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  const go = (to) => { setOpen(false); setQ(""); nav(to); };
  return (
    <div className="relative w-full max-w-md">
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
      <input ref={ref} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Rechercher un client, un devis…" aria-label="Recherche"
        className="w-full rounded-xl bg-ink/[.04] py-2.5 pl-10 pr-14 text-[14px] outline-none ring-1 ring-transparent transition placeholder:text-ink/40 focus:bg-white focus:ring-brand-600/40" />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold text-ink/40 ring-1 ring-ink/10 sm:block">Ctrl K</kbd>
      <AnimatePresence>
        {open && res && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl bg-white p-2 shadow-[0_24px_60px_-20px_rgba(15,23,41,.35)] ring-1 ring-ink/[.08]">
            {!res.leads.length && !res.documents.length && <p className="p-3 text-[14px] text-ink/50">Aucun résultat pour « {q} ».</p>}
            {res.leads.length > 0 && <p className="px-3 pb-1 pt-2 text-[12px] font-semibold text-ink/40">Clients</p>}
            {res.leads.map((l) => (
              <button key={`l${l.id}`} onMouseDown={() => go(`/admin/leads/${l.id}`)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-fog">
                <Avatar name={l.name} size={28} /><span className="min-w-0"><span className="block truncate text-[14px] font-semibold">{l.name}</span><span className="block truncate text-[12px] text-ink/50">{l.sub}</span></span>
              </button>
            ))}
            {res.documents.length > 0 && <p className="px-3 pb-1 pt-2 text-[12px] font-semibold text-ink/40">Documents</p>}
            {res.documents.map((d) => (
              <button key={`d${d.id}`} onMouseDown={() => go(`/admin/documents/${d.id}`)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-fog">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-50 text-brand-600"><FileText size={14} /></span>
                <span className="min-w-0"><span className="block truncate text-[14px] font-semibold">{d.name}</span><span className="block truncate text-[12px] text-ink/50">{d.sub}</span></span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NewMenu() {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const items = [["Nouveau devis", "/admin/documents/nouveau?kind=devis", FileText], ["Nouvelle facture", "/admin/documents/nouveau?kind=facture", FileText], ["Nouveau lead", "/admin/leads?new=1", Users], ["Rendez-vous", "/admin/calendrier?new=1", CalendarDays], ["Nouvel email", "/admin/mail?compose=1", Inbox]];
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <button onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2.5 text-[14px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(47,91,255,.6)] hover:bg-brand-700">
        <Plus size={17} strokeWidth={2.5} /> <span className="hidden sm:inline">Nouveau</span> <ChevronDown size={15} className="hidden opacity-70 sm:block" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }}
            className="absolute right-0 top-12 z-50 w-56 rounded-2xl bg-white p-1.5 shadow-[0_24px_60px_-20px_rgba(15,23,41,.35)] ring-1 ring-ink/[.08]">
            {items.map(([label, to, Icon]) => (
              <button key={label} onClick={() => { setOpen(false); nav(to); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[14px] font-medium hover:bg-fog">
                <Icon size={16} className="text-ink/50" /> {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SiteSwitch() {
  const { site, setSite, sites } = useSiteFilter();
  if (sites.length < 2) return null;
  return (
    <label className="relative hidden items-center md:flex" title="Site affiché">
      <span className="pointer-events-none absolute left-3 h-2.5 w-2.5 rounded-full" style={{ background: site ? SITE_STYLE[site]?.dot : "conic-gradient(#2F5BFF 0 33%, #FFC400 0 66%, #0D7668 0)" }} />
      <select value={site} onChange={(e) => setSite(e.target.value)} aria-label="Site affiché"
        className="appearance-none rounded-xl bg-white py-2.5 pl-8 pr-8 text-[13.5px] font-semibold text-ink ring-1 ring-ink/[.1] outline-none hover:ring-ink/20 focus:ring-2 focus:ring-brand-600/40">
        <option value="">Tous les sites</option>
        {sites.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute right-2.5 text-ink/45" />
    </label>
  );
}

/** Re-mounts the current page when another website is selected, so every page reloads its data. */
function SiteScopedOutlet() {
  const { site } = useSiteFilter();
  return <Outlet key={site || "all"} />;
}

export default function AdminLayout() {
  return <SiteFilterProvider><PhoneProvider><AdminShell /></PhoneProvider></SiteFilterProvider>;
}

function AdminShell() {
  const [drawer, setDrawer] = useState(false);
  const loc = useLocation();
  const { user } = useAuth();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <div className="min-h-screen bg-[#F5F7FB] text-ink">
      <div className="fixed inset-y-0 left-0 hidden w-[248px] border-r border-ink/[.06] lg:block"><Sidebar /></div>
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[70] bg-ink/30 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)}>
            <motion.div className="h-full w-[264px] shadow-2xl" initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", stiffness: 400, damping: 40 }} onClick={(e) => e.stopPropagation()}>
              <Sidebar onNavigate={() => setDrawer(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-ink/[.06] bg-[#F5F7FB]/85 px-4 py-3 backdrop-blur-xl sm:px-8">
          <button className="rounded-lg p-2 hover:bg-white lg:hidden" onClick={() => setDrawer(true)} aria-label="Menu">{drawer ? <X size={20} /> : <Menu size={20} />}</button>
          <GlobalSearch />
          <div className="ml-auto flex items-center gap-2">
            <SiteSwitch />
            <PhoneStatus />
            <NewMenu />
            <button className="relative rounded-xl p-2.5 text-ink/60 hover:bg-white" aria-label="Notifications">
              <Bell size={19} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#F5F7FB]" />
            </button>
            <div className="ml-1 flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 hover:bg-white">
              <Avatar name="Mehdi" size={34} />
              <div className="hidden leading-tight md:block"><div className="text-[13px] font-bold">Mehdi</div><div className="text-[12px] text-ink/45">Gérant</div></div>
            </div>
          </div>
        </header>
        <motion.main key={loc.pathname} className="mx-auto max-w-[1360px] px-4 py-7 sm:px-8"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}>
          <SiteScopedOutlet />
        </motion.main>
        <PhoneDock hidden={loc.pathname === "/admin/telephone"} />
      </div>
    </div>
  );
}
