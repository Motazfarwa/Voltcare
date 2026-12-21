import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { api } from "../lib/api";
import { eur } from "../lib/format";
import { useCart } from "../context/CartContext";
import { ErrorBox, PageHeader } from "../components/ui";

const INSTALL_FEE = 89;
const DELIVERY = [
  ["installation", "Pose par un technicien", `Atelier ou domicile · +${INSTALL_FEE} €`],
  ["delivery", "Livraison seule", "Livraison suivie, offerte"],
  ["pickup", "Retrait en atelier", "Gratuit"],
];

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const [form, setForm] = useState({ customer_name: "", email: "", phone: "", address: "", city: "", postal_code: "", delivery_method: "installation", payment_method: "on_site", notes: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [order, setOrder] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => { if (order) window.scrollTo({ top: 0 }); }, [order]);

  const fee = form.delivery_method === "installation" ? INSTALL_FEE : 0;

  const navigate = useNavigate();
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try {
      const o = await api.createOrder({ ...form, items: items.map((i) => ({ product_id: i.id, quantity: i.qty })) });
      clear();
      navigate("/merci", { state: { kind: "commande", reference: o.reference, firstName: form.customer_name.trim().split(" ")[0], total: eur(o.total) } });
    } catch (err) { setError(err); } finally { setBusy(false); }
  };

  if (order) {
    return (
      <section className="container-x max-w-xl py-20 text-center">
        <CheckCircle2 size={56} className="mx-auto text-brand-600" />
        <h1 className="mt-4 text-3xl font-semibold">Merci, commande enregistrée !</h1>
        <p className="mt-2 text-ink/65">Référence <b>{order.reference}</b> · total {eur(order.total)}</p>
        <p className="mt-2 text-ink/65">Un conseiller vous contacte pour confirmer la compatibilité et planifier {order.delivery_method === "installation" ? "la pose" : "l'envoi"}.</p>
        <Link to={`/suivi-commande?ref=${order.reference}`} className="btn-primary mt-6">Suivre ma commande</Link>
      </section>
    );
  }

  if (!items.length) {
    return <section className="container-x py-20 text-center"><p className="text-ink/65">Votre panier est vide.</p><Link to="/boutique" className="btn-primary mt-4">Voir la boutique</Link></section>;
  }

  return (
    <>
      <PageHeader chip="Commande" title="Finaliser ma" highlight="commande" />
      <form onSubmit={submit} className="container-x grid gap-8 py-12 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card grid gap-4 p-6 sm:grid-cols-2">
            <h2 className="text-lg font-bold sm:col-span-2">Vos coordonnées</h2>
            <div><label className="label">Nom complet *</label><input required className="input" value={form.customer_name} onChange={set("customer_name")} /></div>
            <div><label className="label">Téléphone *</label><input required className="input" value={form.phone} onChange={set("phone")} /></div>
            <div className="sm:col-span-2"><label className="label">Email *</label><input required type="email" className="input" value={form.email} onChange={set("email")} /></div>
            <div className="sm:col-span-2"><label className="label">Adresse *</label><input required className="input" value={form.address} onChange={set("address")} /></div>
            <div><label className="label">Ville *</label><input required className="input" value={form.city} onChange={set("city")} /></div>
            <div><label className="label">Code postal</label><input className="input" value={form.postal_code} onChange={set("postal_code")} /></div>
          </div>
          <div className="card p-6">
            <h2 className="text-lg font-bold">Livraison & pose</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {DELIVERY.map(([v, t, d]) => (
                <label key={v} className={`cursor-pointer rounded-xl border p-4 ${form.delivery_method === v ? "border-brand-500 bg-brand-50" : "border-ink/10"}`}>
                  <input type="radio" name="dm" className="sr-only" checked={form.delivery_method === v} onChange={() => setForm({ ...form, delivery_method: v })} />
                  <div className="font-semibold">{t}</div><div className="text-xs text-ink/55">{d}</div>
                </label>
              ))}
            </div>
            <h2 className="mt-6 text-lg font-bold">Paiement</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[["on_site", "Sur place (CB / espèces)"], ["transfer", "Virement bancaire"]].map(([v, t]) => (
                <label key={v} className={`cursor-pointer rounded-xl border p-4 font-semibold ${form.payment_method === v ? "border-brand-500 bg-brand-50" : "border-ink/10"}`}>
                  <input type="radio" name="pm" className="sr-only" checked={form.payment_method === v} onChange={() => setForm({ ...form, payment_method: v })} />{t}
                </label>
              ))}
            </div>
            <label className="label mt-6">Remarques (véhicule, immatriculation, disponibilités…)</label>
            <textarea className="input min-h-24" value={form.notes} onChange={set("notes")} />
          </div>
        </div>
        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Récapitulatif</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.qty} × {i.name}</span><b>{eur(i.qty * i.price)}</b></li>)}
          </ul>
          <div className="mt-4 space-y-1 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between"><span>Sous-total</span><span>{eur(subtotal)}</span></div>
            <div className="flex justify-between"><span>Pose</span><span>{fee ? eur(fee) : "—"}</span></div>
            <div className="flex justify-between pt-2 text-lg font-semibold"><span>Total</span><span>{eur(subtotal + fee)}</span></div>
          </div>
          <div className="mt-4"><ErrorBox error={error} /></div>
          <button className="btn-primary mt-4 w-full" disabled={busy}>{busy ? "Envoi…" : "Confirmer la commande"}</button>
          <p className="mt-3 text-center text-xs text-ink/55">Aucun paiement en ligne : vous réglez après confirmation de compatibilité.</p>
        </aside>
      </form>
    </>
  );
}
