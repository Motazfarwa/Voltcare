import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import { bo } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { POWERTRAIN } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Loading, PageHead, Pill, Toggle, inputCls } from "../../components/admin/kit";

export default function Vehicles() {
  const { data, loading, error, setData } = useFetch(() => bo.vehicles());
  const [open, setOpen] = useState(null);
  const [q, setQ] = useState("");
  const [err, setErr] = useState(null);
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  const setBrand = async (b, v) => {
    setData(data.map((x) => (x.id === b.id ? { ...x, is_active: v } : x)));
    try { await bo.toggleBrand(b.id, v); } catch (e) { setErr(e); }
  };
  const setModel = async (b, m, v) => {
    setData(data.map((x) => (x.id === b.id ? { ...x, models: x.models.map((y) => (y.id === m.id ? { ...y, is_active: v } : y)) } : x)));
    try { await bo.toggleModel(m.id, v); } catch (e) { setErr(e); }
  };
  const rows = data.filter((b) => !q || `${b.name} ${b.models.map((m) => m.name).join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  const activeModels = data.reduce((a, b) => a + (b.is_active ? b.models.filter((m) => m.is_active).length : 0), 0);

  return (
    <div>
      <PageHead title="Véhicules" sub={`${data.filter((b) => b.is_active).length} marques et ${activeModels} modèles proposés sur le site. Désactivez ceux que l'atelier ne prend pas en charge.`}>
        <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Marque ou modèle" className={`${inputCls} w-60 py-2 pl-9`} /></div>
      </PageHead>
      <ErrorBox error={err} />
      <div className="overflow-hidden rounded-2xl bg-white shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06]">
        {rows.map((b) => {
          const isOpen = open === b.id || !!q;
          const on = b.models.filter((m) => m.is_active).length;
          return (
            <div key={b.id} className="border-b border-ink/[.05] last:border-0">
              <div className="flex items-center gap-4 px-5 py-4">
                <button onClick={() => setOpen(isOpen ? null : b.id)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[15px] font-extrabold ${b.is_active ? "bg-brand-50 text-brand-700" : "bg-ink/[.04] text-ink/35"}`}>{b.name.slice(0, 2)}</span>
                  <div className="min-w-0"><div className={`font-bold ${b.is_active ? "" : "text-ink/40"}`}>{b.name}</div><div className="text-[13px] text-ink/50">{on} / {b.models.length} modèles actifs</div></div>
                  <ChevronDown size={18} className={`ml-auto text-ink/35 transition ${isOpen ? "rotate-180" : ""}`} />
                </button>
                <Toggle checked={b.is_active} onChange={(v) => setBrand(b, v)} label={`Activer ${b.name}`} />
              </div>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <ul className="grid gap-2 bg-ink/[.015] px-5 pb-4 pt-1 sm:grid-cols-2 xl:grid-cols-3">
                      {b.models.map((m) => (
                        <li key={m.id} className={`flex items-center gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-ink/[.06] ${!b.is_active ? "opacity-50" : ""}`}>
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-semibold">{b.name} {m.name}</div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-ink/50"><Pill cls="bg-ink/[.05] text-ink/60">{POWERTRAIN[m.powertrain] || m.powertrain}</Pill>{m.year_start}–{m.year_end ?? "auj."}{m.battery_kwh && ` · ${m.battery_kwh} kWh`}</div>
                          </div>
                          <Toggle checked={m.is_active} onChange={(v) => setModel(b, m, v)} label={`Activer ${b.name} ${m.name}`} />
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
