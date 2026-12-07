import { useNavigate } from "react-router-dom";
import { Globe, MailCheck, MailX, Phone, PhoneMissed, Voicemail } from "lucide-react";
import { INTENT, OUTCOME, URGENCY, date, duration } from "../../lib/format";
import { SiteBadge } from "../../components/admin/kit";

export const scoreClass = (n) => (n >= 70 ? "bg-cell/10 text-cell" : n >= 40 ? "bg-volt/15 text-volt" : "bg-fog text-ink/60");
export const urgencyClass = { high: "text-alert", medium: "text-volt", low: "text-ink/50" };

function ChannelIcon({ c }) {
  if (c.channel === "web") return <Globe size={15} className="text-ink/45" />;
  if (c.status === "missed") return <PhoneMissed size={15} className="text-alert" />;
  if (c.status === "voicemail") return <Voicemail size={15} className="text-volt" />;
  return <Phone size={15} className="text-brand-600" />;
}

export default function CallsTable({ calls }) {
  const navigate = useNavigate();
  if (!calls?.length) return <div className="card p-10 text-center text-ink/55">Aucun appel pour le moment.</div>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-[14px]">
        <thead className="text-left text-[12px] text-ink/45">
          <tr className="border-b border-ink/[.06]">
            {["Date", "Client", "Demande", "Résultat", "Score", "Conseiller", "Urgence", "Durée", "Email"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {calls.map((c) => (
            <tr key={c.id} onClick={() => navigate(`/admin/appels/${c.id}`)} className="cursor-pointer border-t border-ink/[.05] hover:bg-fog/70">
              <td className="whitespace-nowrap px-4 py-3.5 text-ink/60">{date(c.started_at)}</td>
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-2 font-medium"><ChannelIcon c={c} />{c.report?.customer_name || (c.channel === "web" ? "Visiteur web" : c.from_number)}
                  <SiteBadge site={c.site} />{c.report?.alerts?.length > 0 && <span title={c.report.alerts.join(" · ")} className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-600 ring-1 ring-rose-200">{c.report.alerts.length} alerte{c.report.alerts.length > 1 ? "s" : ""}</span>}</div>
              </td>
              <td className="px-4 py-3.5">{c.report ? INTENT[c.report.caller_intent] || c.report.caller_intent : "—"}</td>
              <td className="px-4 py-3.5">{c.report?.outcome ? OUTCOME[c.report.outcome] : c.transcript_status === "pending" ? <span className="text-ink/45">Analyse…</span> : "—"}</td>
              <td className="px-4 py-3.5">{c.report ? <span className={`num rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${scoreClass(c.report.lead_score)}`}>{c.report.lead_score}</span> : "—"}</td>
              <td className="num px-4 py-3.5">{c.report?.employee_score != null ? `${c.report.employee_score}/100` : "—"}</td>
              <td className={`px-4 py-3.5 font-medium ${urgencyClass[c.report?.urgency] || ""}`}>{URGENCY[c.report?.urgency] ?? "—"}</td>
              <td className="num whitespace-nowrap px-4 py-3.5 text-ink/60">{duration(c.duration_seconds)}</td>
              <td className="px-4 py-3.5">{c.report ? (c.report.email_sent ? <MailCheck size={16} className="text-cell" /> : <MailX size={16} className="text-alert" />) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
