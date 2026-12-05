import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check } from "lucide-react";
import { api } from "../lib/api";
import { STATUS, date, eur } from "../lib/format";
import { ErrorBox, PageHeader } from "../components/ui";

const FLOW = ["pending", "confirmed", "scheduled", "completed"];

export default function OrderTracking() {
  const [params] = useSearchParams();
  const [ref, setRef] = useState(params.get("ref") || "");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault(); setError(null);
    try { setOrder(await api.trackOrder(ref.trim(), email.trim())); } catch (err) { setOrder(null); setError(err); }
  };
  const idx = order ? FLOW.indexOf(order.status) : -1;

  return (
    <>
      <PageHeader chip="Suivi" title="Suivre ma" highlight="commande" />
      <section className="container-x max-w-2xl py-12">
        <form onSubmit={submit} className="card grid gap-3 p-6 sm:grid-cols-3">
          <input required className="input" placeholder="Référence (CMD-…)" value={ref} onChange={(e) => setRef(e.target.value)} />
          <input required type="email" className="input" placeholder="Email de commande" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn-primary">Rechercher</button>
        </form>
        <div className="mt-4"><ErrorBox error={error} /></div>
        {order && (
          <div className="card mt-6 p-6">
            <div className="flex justify-between"><b>{order.reference}</b><span className="text-sm text-slate-500">{date(order.created_at)}</span></div>
            {order.status === "cancelled" ? <p className="mt-4 font-semibold text-rose-600">Commande annulée</p> : (
              <ol className="mt-6 grid grid-cols-4 gap-2 text-center text-xs">
                {FLOW.map((s, i) => (
                  <li key={s}>
                    <div className={`mx-auto grid h-8 w-8 place-items-center rounded-full ${i <= idx ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-400"}`}>{i <= idx ? <Check size={14} /> : i + 1}</div>
                    <div className="mt-2 font-medium">{STATUS[s]}</div>
                  </li>
                ))}
              </ol>
            )}
            <ul className="mt-6 space-y-1 border-t border-slate-100 pt-4 text-sm">
              {order.items.map((i) => <li key={i.product_id} className="flex justify-between"><span>{i.quantity} × {i.product_name}</span><span>{eur(i.unit_price * i.quantity)}</span></li>)}
              <li className="flex justify-between pt-2 font-bold"><span>Total</span><span>{eur(order.total)}</span></li>
            </ul>
          </div>
        )}
      </section>
    </>
  );
}
