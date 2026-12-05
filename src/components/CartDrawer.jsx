import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { eur } from "../lib/format";

export default function CartDrawer() {
  const { items, open, setOpen, update, remove, subtotal } = useCart();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <h3 className="flex items-center gap-2 text-lg font-bold"><ShoppingBag size={18} /> Mon panier</h3>
          <button onClick={() => setOpen(false)} className="rounded-lg p-1 hover:bg-slate-100" aria-label="Fermer"><X /></button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 && <p className="py-10 text-center text-slate-500">Votre panier est vide.</p>}
          {items.map((i) => (
            <div key={i.id} className="card flex gap-3 p-3">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-brand-50 text-2xl">🔋</div>
              <div className="min-w-0 flex-1">
                <Link to={`/boutique/${i.slug}`} onClick={() => setOpen(false)} className="line-clamp-2 text-sm font-semibold hover:text-brand-700">{i.name}</Link>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-slate-200">
                    <button className="p-1.5" onClick={() => update(i.id, i.qty - 1)} aria-label="Moins"><Minus size={14} /></button>
                    <span className="w-7 text-center text-sm">{i.qty}</span>
                    <button className="p-1.5" onClick={() => update(i.id, i.qty + 1)} aria-label="Plus"><Plus size={14} /></button>
                  </div>
                  <span className="font-bold">{eur(i.price * i.qty)}</span>
                </div>
              </div>
              <button onClick={() => remove(i.id)} className="self-start p-1 text-slate-400 hover:text-rose-500" aria-label="Retirer"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <div className="border-t border-slate-200 p-5">
            <div className="flex justify-between text-lg font-bold"><span>Sous-total</span><span>{eur(subtotal)}</span></div>
            <p className="mt-1 text-xs text-slate-500">Paiement sur place ou par virement · reprise de l'ancienne batterie incluse</p>
            <Link to="/commande" onClick={() => setOpen(false)} className="btn-primary mt-4 w-full">Passer la commande</Link>
          </div>
        )}
      </aside>
    </div>
  );
}
