import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Info, PhoneCall } from "lucide-react";
import { api } from "../lib/api";
import { useFetch } from "../lib/useFetch";
import { PHONE, PHONE_HREF, SERVICE, VERDICT, eur } from "../lib/format";
import ProductCard from "../components/ProductCard";
import { ErrorBox, HealthGauge, Spinner } from "../components/ui";

export default function DiagnosticResult() {
  const { reference } = useParams();
  const { data: d, loading, error, setData } = useFetch(() => api.diagnostic(reference), [reference]);
  const [form, setForm] = useState({ customer_name: "", email: "", phone: "", city: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [sent, setSent] = useState(false);

  if (loading) return <Spinner label="Analyse de votre batterie…" />;
  if (error) return <div className="container-x py-12"><ErrorBox error={error} /></div>;

  const v = VERDICT[d.verdict];
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { setData(await api.diagnosticContact(reference, form)); setSent(true); }
    catch (e2) { setErr(e2); } finally { setBusy(false); }
  };

  return (
    <section className="container-x py-12">
      <div className="text-sm text-slate-500">Diagnostic n° <b>{d.reference}</b></div>
      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <div className="card p-8 lg:col-span-2">
          <div className="flex flex-col items-center gap-8 sm:flex-row">
            <HealthGauge score={d.health_score} color={v.ring} />
            <div className="flex-1">
              <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${v.bg} ${v.color}`}>{v.label}</span>
              {d.vehicle_model && <h1 className="mt-3 text-2xl font-extrabold">{d.vehicle_model.name} {d.vehicle_year && `· ${d.vehicle_year}`}</h1>}
              <p className="mt-2 text-slate-600">Service recommandé : <b>{SERVICE[d.recommended_service]}</b></p>
              <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                <div className="text-xs text-slate-500">Estimation indicative</div>
                <div className="text-2xl font-extrabold">{d.estimate_max === 0 ? "Aucun frais" : `${eur(d.estimate_min)} – ${eur(d.estimate_max)}`}</div>
                <div className="text-xs text-slate-500">Prix définitif après mesure en atelier (diagnostic gratuit).</div>
              </div>
            </div>
          </div>
          <h2 className="mt-8 flex items-center gap-2 font-bold"><Info size={18} className="text-brand-600" /> Pourquoi ce score ?</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">{d.explanation.map((x) => <li key={x} className="rounded-xl bg-slate-50 px-4 py-2.5">{x}</li>)}</ul>
        </div>

        <div className="card p-6">
          {sent || d.phone ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto text-brand-500" size={44} />
              <h2 className="mt-3 text-xl font-bold">Demande enregistrée</h2>
              <p className="mt-2 text-sm text-slate-600">Un conseiller vous rappelle rapidement pour fixer votre diagnostic gratuit.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <h2 className="text-xl font-bold">Réserver mon diagnostic gratuit</h2>
              <p className="text-sm text-slate-500">Nous vous rappelons pour fixer un créneau.</p>
              <input required className="input" placeholder="Nom complet" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
              <input required type="email" className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input required className="input" placeholder="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input className="input" placeholder="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              <ErrorBox error={err} />
              <button className="btn-primary w-full" disabled={busy}>{busy ? "Envoi…" : "Être rappelé"}</button>
            </form>
          )}
          <a href={PHONE_HREF} className="btn-ghost mt-4 w-full"><PhoneCall size={16} /> {PHONE}</a>
        </div>
      </div>

      {d.recommended_products?.length > 0 && (
        <>
          <h2 className="mt-14 text-2xl font-extrabold">Solutions adaptées</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{d.recommended_products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </>
      )}
      <div className="mt-10 text-center"><Link to="/diagnostic" className="text-sm font-semibold text-brand-700">Refaire un diagnostic</Link></div>
    </section>
  );
}
