import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { STATUS, date, eur } from "../../lib/format";
import { ErrorBox, Spinner } from "../../components/ui";

const ORDER_STATUSES = ["pending", "confirmed", "scheduled", "completed", "cancelled"];
const DELIVERY = { installation: "Pose", delivery: "Livraison", pickup: "Retrait" };

export default function Orders() {
  const { data, loading, error, setData } = useFetch(() => api.adminOrders());
  const setStatus = async (id, status) => {
    if (status === "cancelled" && !window.confirm("Annuler la commande ? Le stock sera remis à jour.")) return;
    const u = await api.adminOrderStatus(id, status);
    setData(data.map((o) => (o.id === id ? u : o)));
  };
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Commandes</h1>
      <div className="mt-6 space-y-3">
        <ErrorBox error={error} />
        {loading ? <Spinner /> : data.length === 0 ? <div className="card p-8 text-center text-slate-500">Aucune commande.</div> : data.map((o) => (
          <div key={o.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><b className="font-mono">{o.reference}</b> <span className="text-sm text-slate-500">· {date(o.created_at)}</span></div>
              <div className="flex items-center gap-3">
                <span className="text-lg font-extrabold">{eur(o.total)}</span>
                <select className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-2 text-sm text-slate-600">{o.customer_name} · {o.email} · <a className="text-brand-700" href={`tel:${o.phone}`}>{o.phone}</a> · {o.address}, {o.postal_code} {o.city}</div>
            <div className="mt-1 text-xs text-slate-500">{DELIVERY[o.delivery_method]} · paiement {o.payment_method === "on_site" ? "sur place" : "virement"}{o.notes && ` · « ${o.notes} »`}</div>
            <ul className="mt-3 text-sm">{o.items.map((i) => <li key={i.product_id}>{i.quantity} × {i.product_name} — {eur(i.unit_price)}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}
