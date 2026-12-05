import { useState } from "react";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { CATEGORY, eur } from "../../lib/format";
import { ErrorBox, Spinner } from "../../components/ui";

function Row({ p, onSaved }) {
  const [price, setPrice] = useState(p.price);
  const [stock, setStock] = useState(p.stock);
  const [busy, setBusy] = useState(false);
  const dirty = Number(price) !== p.price || Number(stock) !== p.stock;
  const save = async (extra = {}) => {
    setBusy(true);
    try { onSaved(await api.adminPatchProduct(p.id, { price: Number(price), stock: Number(stock), ...extra })); } finally { setBusy(false); }
  };
  return (
    <tr className={`border-t border-slate-100 ${p.is_active ? "" : "opacity-50"}`}>
      <td className="p-3"><div className="font-medium">{p.name}</div><div className="text-xs text-slate-500">{p.sku} · {CATEGORY[p.category]}</div></td>
      <td className="p-3"><input type="number" className="w-24 rounded-lg border border-slate-200 px-2 py-1" value={price} onChange={(e) => setPrice(e.target.value)} /></td>
      <td className="p-3"><input type="number" className={`w-20 rounded-lg border px-2 py-1 ${stock <= 3 ? "border-amber-400" : "border-slate-200"}`} value={stock} onChange={(e) => setStock(e.target.value)} /></td>
      <td className="p-3 text-slate-500">{p.compare_at_price ? eur(p.compare_at_price) : "—"}</td>
      <td className="p-3">
        <div className="flex gap-2">
          <button disabled={!dirty || busy} onClick={() => save()} className="rounded-lg bg-brand-700 px-3 py-1 text-xs font-semibold text-white disabled:opacity-30">Enregistrer</button>
          <button disabled={busy} onClick={() => save({ is_active: !p.is_active })} className="rounded-lg border border-slate-200 px-3 py-1 text-xs">{p.is_active ? "Masquer" : "Publier"}</button>
        </div>
      </td>
    </tr>
  );
}

export default function Products() {
  const { data, loading, error, setData } = useFetch(() => api.adminProducts());
  const onSaved = (u) => setData(data.map((p) => (p.id === u.id ? u : p)));
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Produits & stock</h1>
      <p className="mt-1 text-sm text-slate-500">Création de produits : endpoint <code>POST /api/admin/products</code> (voir /docs).</p>
      <div className="mt-6"><ErrorBox error={error} /></div>
      {loading ? <Spinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500"><tr><th className="p-3">Produit</th><th className="p-3">Prix (€)</th><th className="p-3">Stock</th><th className="p-3">Prix barré</th><th className="p-3"></th></tr></thead>
            <tbody>{data.map((p) => <Row key={p.id} p={p} onSaved={onSaved} />)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
