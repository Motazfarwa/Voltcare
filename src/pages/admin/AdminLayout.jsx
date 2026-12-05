import { Link, NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, LogOut, Package, PhoneCall, ShoppingCart, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Logo } from "../../components/ui";

const NAV = [
  ["/admin", "Tableau de bord", LayoutDashboard, true],
  ["/admin/appels", "Appels IA", PhoneCall],
  ["/admin/prospects", "Prospects", Users],
  ["/admin/commandes", "Commandes", ShoppingCart],
  ["/admin/produits", "Produits & stock", Package],
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-5 md:flex">
        <Link to="/"><Logo /></Link>
        <nav className="mt-8 space-y-1">
          {NAV.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto border-t border-slate-100 pt-4 text-sm">
          <div className="truncate text-slate-500">{user?.email}</div>
          <button onClick={logout} className="mt-2 flex items-center gap-2 font-medium text-slate-600 hover:text-rose-600"><LogOut size={16} /> Déconnexion</button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white p-2 md:hidden">
          {NAV.map(([to, label, , end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-sm ${isActive ? "bg-brand-50 text-brand-700" : ""}`}>{label}</NavLink>)}
        </nav>
        <main className="p-5 sm:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
