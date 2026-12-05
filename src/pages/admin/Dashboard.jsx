import { Link } from "react-router-dom";
import { Flame, Mail, PhoneCall, ShoppingCart, Stethoscope, TrendingUp, Users } from "lucide-react";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { eur } from "../../lib/format";
import { ErrorBox, Spinner } from "../../components/ui";
import CallsTable from "./CallsTable";

export default function Dashboard() {
  const { data: s, loading, error } = useFetch(() => api.adminStats());
  if (loading) return <Spinner />;
  if (error) return <ErrorBox error={error} />;
  const tiles = [
    [PhoneCall, "Appels (total)", s.calls_total, `${s.calls_today} aujourd'hui`],
    [Mail, "Rapports envoyés", s.reports_emailed, "au gérant par email"],
    [TrendingUp, "Score moyen", s.avg_lead_score, "sur 100"],
    [Flame, "Prospects chauds", s.hot_leads, "score ≥ 70"],
    [Stethoscope, "Diagnostics", s.diagnostics_total, "pré-diagnostics en ligne"],
    [Users, "Contacts à traiter", s.contacts_new, "nouveaux"],
    [ShoppingCart, "Commandes", s.orders_total, eur(s.revenue_total)],
  ];
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Tableau de bord</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map(([Icon, l, v, sub]) => (
          <div key={l} className="card p-5">
            <div className="flex items-center justify-between text-sm text-slate-500">{l}<Icon size={18} className="text-brand-600" /></div>
            <div className="mt-2 text-3xl font-extrabold">{v}</div>
            <div className="text-xs text-slate-500">{sub}</div>
          </div>
        ))}
      </div>
      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-lg font-bold">Derniers appels</h2>
        <Link to="/admin/appels" className="text-sm font-semibold text-brand-700">Tout voir</Link>
      </div>
      <div className="mt-4"><CallsTable calls={s.recent_calls} /></div>
    </div>
  );
}
