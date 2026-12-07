import { useState } from "react";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { CATEGORY, eur } from "../../lib/format";
import { ErrorBox } from "../../components/ui";
import { Package } from "lucide-react";
import { Btn, Loading, PageHead, Pill, inputCls } from "../../components/admin/kit";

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
    <tr className={`border-t border-ink/[.045] ${p.is_active ? "" : "opacity-50"}`}>
      <td className="px-5 py-3"><div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Package size={18} /></span><div><div className="font-semibold">{p.name}</div><div className="text-[12px] text-ink/50">{p.sku} · {CATEGORY[p.category]}</div></div></div></td>
      <td className="px-5 py-3"><input type="number" aria-label="Prix" className={`${inputCls} w-28 py-1.5 text-right`} value={price} onChange={(e) => setPrice(e.target.value)} /></td>
      <td className="px-5 py-3"><div className="flex items-center gap-2"><input type="number" aria-label="Stock" className={`${inputCls} w-20 py-1.5 text-right ${stock <= 3 ? "ring-amber-400" : ""}`} value={stock} onChange={(e) => setStock(e.target.value)} />{stock <= 3 && <Pill cls="bg-amber-50 text-amber-700">Stock bas</Pill>}</div></td>
      <td className="px-5 py-3 text-ink/50 line-through">{p.compare_at_price ? eur(p.compare_at_price) : ""}</td>
      <td className="px-5 py-3">
        <div className="flex justify-end gap-2">
          <Btn className="px-3 py-1.5 text-[13px]" disabled={!dirty || busy} onClick={() => save()}>Enregistrer</Btn>
          <Btn variant="ghost" className="px-3 py-1.5 text-[13px]" disabled={busy} onClick={() => save({ is_active: !p.is_active })}>{p.is_active ? "Masquer" : "Publier"}</Btn>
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
      <PageHead title="Produits & stock" sub="Modifiez les prix et le stock, masquez un produit de la boutique en un clic." />
      <ErrorBox error={error} />
      {loading ? <Loading /> : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_6px_20px_-12px_rgba(15,23,41,.12)] ring-1 ring-ink/[.06]">
          <table className="w-full text-[14px]">
            <thead className="text-left text-[12px] font-semibold text-ink/45"><tr><th className="px-5 py-3">Produit</th><th className="px-5 py-3">Prix TTC (€)</th><th className="px-5 py-3">Stock</th><th className="px-5 py-3">Prix barré</th><th className="px-5 py-3"></th></tr></thead>
            <tbody>{data.map((p) => <Row key={p.id} p={p} onSaved={onSaved} />)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
