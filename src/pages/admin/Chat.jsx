import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessagesSquare, Sparkles } from "lucide-react";
import { api, bo } from "../../lib/api";
import { INTENT, OUTCOME, ago, date } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Avatar, Empty, PageHead, Pill, SiteBadge } from "../../components/admin/kit";
import { useSiteFilter } from "../../context/SiteFilterContext";

export default function Chat() {
  const [list, setList] = useState(null);
  const [sel, setSel] = useState(null);
  const [conv, setConv] = useState(null);
  const [err, setErr] = useState(null);
  const { site, params } = useSiteFilter();
  useEffect(() => { bo.chats(params).then((l) => { setList(l); setSel(l[0]?.id ?? null); }).catch(setErr); }, [site]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sel == null) return; setConv(null); api.adminCall(sel).then(setConv).catch(setErr); }, [sel]);
  const r = conv?.report;

  return (
    <div>
      <PageHead title="Chat du site" sub="Conversations des visiteurs avec l'assistant IA du site, résumées et notées automatiquement." />
      <ErrorBox error={err} />
      <div className="grid overflow-hidden rounded-2xl bg-white shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06] lg:h-[calc(100vh-220px)] lg:min-h-[560px] lg:grid-cols-[340px_1fr_300px]">
        <ul className="min-h-0 overflow-y-auto border-r border-ink/[.06]">
          {list?.length === 0 && <Empty icon={MessagesSquare} title="Aucune conversation" />}
          {list?.map((c) => (
            <li key={c.id}>
              <button onClick={() => setSel(c.id)} className={`relative flex w-full gap-3 border-b border-ink/[.04] px-4 py-3.5 text-left ${sel === c.id ? "bg-brand-50/70" : "hover:bg-ink/[.02]"}`}>
                {sel === c.id && <motion.span layoutId="chat-sel" className="absolute inset-y-0 left-0 w-[3px] bg-brand-600" />}
                <Avatar name={`Visiteur ${c.id}`} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2"><span className="text-[14px] font-semibold">Visiteur #{c.id}</span><span className="text-[11px] text-ink/45">{ago(c.started_at)}</span></div>
                  <div className="truncate text-[13px] text-ink/55">{c.last}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5"><SiteBadge site={c.site} />{c.intent && <Pill cls="bg-ink/[.05] text-ink/60">{INTENT[c.intent] || c.intent}</Pill>}{c.lead_score != null && <Pill cls={c.lead_score >= 70 ? "bg-emerald-50 text-emerald-700" : "bg-sky-50 text-sky-700"}>Score {c.lead_score}</Pill>}</div>
                </div>
              </button>
            </li>
          ))}
        </ul>

        <div className="flex min-h-[420px] min-w-0 flex-col bg-[#F8FAFD]">
          <div className="flex items-center gap-3 border-b border-ink/[.06] bg-white px-6 py-4">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-charge text-white"><Bot size={18} /></span>
            <div><div className="text-[15px] font-bold">Assistant VoltCare</div><div className="text-[12px] text-ink/50">{conv ? date(conv.started_at) : "…"}</div></div>
          </div>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-6 py-6">
            <AnimatePresence>
              {conv?.messages?.map((m, i) => {
                const me = m.role === "caller";
                return (
                  <motion.div key={m.id ?? i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`flex ${me ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed ${me ? "rounded-br-md bg-brand-600 text-white" : "rounded-bl-md bg-white text-ink shadow-sm ring-1 ring-ink/[.06]"}`}>{m.content}</div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        <aside className="min-h-0 overflow-y-auto border-l border-ink/[.06] p-5">
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-brand-600"><Sparkles size={14} /> Analyse IA</p>
          {r ? (
            <div className="mt-3 space-y-4 text-[14px]">
              <p className="leading-relaxed text-ink/75">{r.summary}</p>
              <dl className="space-y-2 rounded-xl bg-ink/[.025] p-3 text-[13px]">
                <div className="flex justify-between"><dt className="text-ink/50">Demande</dt><dd className="font-semibold">{INTENT[r.caller_intent] || r.caller_intent}</dd></div>
                <div className="flex justify-between"><dt className="text-ink/50">Résultat</dt><dd className="font-semibold">{OUTCOME[r.outcome] || r.outcome || "—"}</dd></div>
                <div className="flex justify-between"><dt className="text-ink/50">Score lead</dt><dd className="font-semibold">{r.lead_score}/100</dd></div>
                {r.vehicle && <div className="flex justify-between gap-3"><dt className="text-ink/50">Véhicule</dt><dd className="text-right font-semibold">{r.vehicle}</dd></div>}
              </dl>
              {r.action_items?.length > 0 && <div><p className="mb-1.5 text-[12px] font-semibold text-ink/45">Prochaines actions</p><ul className="space-y-1.5">{r.action_items.map((a) => <li key={a} className="flex gap-2 text-[13px]"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />{a}</li>)}</ul></div>}
              <Link to={`/admin/appels/${conv.id}`} className="inline-block text-[13px] font-semibold text-brand-600 hover:underline">Rapport complet</Link>
            </div>
          ) : <p className="mt-3 text-[14px] text-ink/45">{conv ? "Analyse en cours…" : ""}</p>}
        </aside>
      </div>
    </div>
  );
}
