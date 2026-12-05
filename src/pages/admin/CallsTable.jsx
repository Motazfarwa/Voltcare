import { useNavigate } from "react-router-dom";
import { Globe, MailCheck, MailX, Phone } from "lucide-react";
import { INTENT, STATUS, date, duration } from "../../lib/format";

export const scoreClass = (n) => (n >= 70 ? "bg-emerald-100 text-emerald-700" : n >= 40 ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600");
export const urgencyClass = { high: "text-rose-600", medium: "text-amber-600", low: "text-slate-500" };

export default function CallsTable({ calls }) {
  const navigate = useNavigate();
  if (!calls?.length) return <div className="card p-8 text-center text-slate-500">Aucun appel pour le moment.</div>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
          <tr><th className="p-3">Date</th><th className="p-3">Appelant</th><th className="p-3">Intention</th><th className="p-3">Score</th><th className="p-3">Urgence</th><th className="p-3">Durée</th><th className="p-3">Statut</th><th className="p-3">Email</th></tr>
        </thead>
        <tbody>
          {calls.map((c) => (
            <tr key={c.id} onClick={() => navigate(`/admin/appels/${c.id}`)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50">
              <td className="whitespace-nowrap p-3">{date(c.started_at)}</td>
              <td className="p-3">
                <div className="flex items-center gap-2 font-medium">{c.channel === "phone" ? <Phone size={14} /> : <Globe size={14} />}{c.report?.customer_name || (c.channel === "web" ? "Visiteur web" : c.from_number)}</div>
              </td>
              <td className="p-3">{c.report ? INTENT[c.report.caller_intent] || c.report.caller_intent : "—"}</td>
              <td className="p-3">{c.report ? <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${scoreClass(c.report.lead_score)}`}>{c.report.lead_score}</span> : "—"}</td>
              <td className={`p-3 font-medium ${urgencyClass[c.report?.urgency] || ""}`}>{c.report?.urgency ?? "—"}</td>
              <td className="whitespace-nowrap p-3">{duration(c.duration_seconds)}</td>
              <td className="p-3">{STATUS[c.status] || c.status}</td>
              <td className="p-3">{c.report ? (c.report.email_sent ? <MailCheck size={16} className="text-emerald-600" /> : <MailX size={16} className="text-rose-500" />) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
