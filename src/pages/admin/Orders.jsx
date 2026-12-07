import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { STATUS, date, eur } from "../../lib/format";
import { ErrorBox, Spinner } from "../../components/ui";
import { PageHead, SiteBadge, inputCls } from "../../components/admin/kit";
import { useSiteFilter } from "../../context/SiteFilterContext";

const ORDER_STATUSES = ["pending", "confirmed", "scheduled", "completed", "cancelled"];
const DELIVERY = { installation: "Pose", delivery: "Livraison", pickup: "Retrait" };

export default function Orders() {
  const { site, params } = useSiteFilter();
  const { data, loading, error, setData } = useFetch(() => api.adminOrders(params), [site]);
  const setStatus = async (id, status) => {
    if (status === "cancelled" && !window.confirm("Annuler la commande ? Le stock sera remis à jour.")) return;
    const u = await api.adminOrderStatus(id, status);
    setData(data.map((o) => (o.id === id ? u : o)));
  };
  return (
    <div>
      <PageHead title="Commandes" sub="Commandes de la boutique en ligne, avec pose, livraison ou retrait à l'atelier." />
      <div className="space-y-3">
        <ErrorBox error={error} />
        {loading ? <Spinner /> : data.length === 0 ? <div className="card p-8 text-center text-ink/55">Aucune commande.</div> : data.map((o) => (
          <div key={o.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2"><b className="font-mono">{o.reference}</b> <span className="text-sm text-ink/55">· {date(o.created_at)}</span><SiteBadge site={o.site} /></div>
              <div className="flex items-center gap-3">
                <span className="text-lg font-semibold">{eur(o.total)}</span>
                <select className={`${inputCls} w-auto py-1.5`} value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS[s]}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-2 text-sm text-ink/65">{o.customer_name} · {o.email} · <a className="text-brand-700" href={`tel:${o.phone}`}>{o.phone}</a> · {o.address}, {o.postal_code} {o.city}</div>
            <div className="mt-1 text-xs text-ink/55">{DELIVERY[o.delivery_method]} · paiement {o.payment_method === "on_site" ? "sur place" : "virement"}{o.notes && ` · « ${o.notes} »`}</div>
            <ul className="mt-3 text-sm">{o.items.map((i) => <li key={i.product_id}>{i.quantity} × {i.product_name} — {eur(i.unit_price)}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}
