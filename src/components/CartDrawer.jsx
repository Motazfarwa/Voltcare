import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { eur } from "../lib/format";
import { ProductArt } from "./ui";

export default function CartDrawer() {
  const { items, open, setOpen, update, remove, subtotal } = useCart();
  if (!open) return null;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[70] bg-ink/30 backdrop-blur-md" onClick={() => setOpen(false)}>
      <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} transition={{ type: "spring", stiffness: 260, damping: 30 }} className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-surface shadow-lift ring-1 ring-ink/10" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink/10 p-5">
          <h3 className="flex items-center gap-2 text-lg font-bold"><ShoppingBag size={18} /> Mon panier</h3>
          <button onClick={() => setOpen(false)} className="rounded-lg p-1 hover:bg-ink/5" aria-label="Fermer"><X /></button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 && <p className="py-10 text-center text-ink/55">Votre panier est vide.</p>}
          {items.map((i) => (
            <div key={i.id} className="card flex gap-3 p-3">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[10px] bg-fog p-1.5"><ProductArt category={i.category} className="h-full w-full" /></div>
              <div className="min-w-0 flex-1">
                <Link to={`/boutique/${i.slug}`} onClick={() => setOpen(false)} className="line-clamp-2 text-sm font-semibold hover:text-brand-700">{i.name}</Link>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-ink/10">
                    <button className="p-1.5" onClick={() => update(i.id, i.qty - 1)} aria-label="Moins"><Minus size={14} /></button>
                    <span className="w-7 text-center text-sm">{i.qty}</span>
                    <button className="p-1.5" onClick={() => update(i.id, i.qty + 1)} aria-label="Plus"><Plus size={14} /></button>
                  </div>
                  <span className="font-bold">{eur(i.price * i.qty)}</span>
                </div>
              </div>
              <button onClick={() => remove(i.id)} className="self-start p-1 text-ink/40 hover:text-alert" aria-label="Retirer"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <div className="border-t border-ink/10 p-5">
            <div className="flex justify-between text-lg font-bold"><span>Sous-total</span><span>{eur(subtotal)}</span></div>
            <p className="mt-1 text-xs text-ink/55">Paiement sur place ou par virement · reprise de l'ancienne batterie incluse</p>
            <Link to="/commande" onClick={() => setOpen(false)} className="btn-primary mt-4 w-full">Passer la commande</Link>
          </div>
        )}
      </motion.aside>
    </motion.div>
  );
}
