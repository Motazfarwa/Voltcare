import { useState } from "react";
import { Bot, CheckCircle2, Clock, Mail, Phone } from "lucide-react";
import { api } from "../lib/api";
import { EMAIL, PHONE, PHONE_HREF } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import { ErrorBox, PageHeader } from "../components/ui";

const TYPES = [["diagnostic", "Diagnostic batterie"], ["reparation", "Réparation"], ["remplacement", "Remplacement / achat"], ["devis", "Devis"], ["autre", "Autre question"]];

export default function Contact() {
  const { vehicle } = useVehicle();
  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "", request_type: "diagnostic", vehicle: vehicle?.label || "", message: "", wants_callback: true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await api.contact(form); setDone(true); } catch (err) { setError(err); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader chip="Contact" title="Parlons de votre" highlight="batterie"
        subtitle="Une question, un devis, un diagnostic ? Écrivez-nous ou appelez : notre assistant IA décroche 24h/24.">
        <a href={PHONE_HREF} className="btn-primary px-6 py-4"><Phone size={18} /> Nous appeler</a>
      </PageHeader>
      <section className="container-x grid gap-8 py-12 lg:grid-cols-3">
        <div className="card p-6 sm:p-8 lg:col-span-2">
          {done ? (
            <div className="py-10 text-center">
              <CheckCircle2 size={52} className="mx-auto text-brand-500" />
              <h2 className="mt-4 text-2xl font-bold">Message envoyé</h2>
              <p className="mt-2 text-slate-600">Merci ! Nous revenons vers vous très rapidement.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Nom complet *</label><input required className="input" placeholder="Votre nom" value={form.name} onChange={set("name")} /></div>
              <div><label className="label">Email *</label><input required type="email" className="input" placeholder="vous@email.com" value={form.email} onChange={set("email")} /></div>
              <div><label className="label">Téléphone *</label><input required className="input" placeholder="06 00 00 00 00" value={form.phone} onChange={set("phone")} /></div>
              <div><label className="label">Ville</label><input className="input" value={form.city} onChange={set("city")} /></div>
              <div><label className="label">Type de demande</label>
                <select className="input" value={form.request_type} onChange={set("request_type")}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
              <div><label className="label">Véhicule</label><input className="input" placeholder="Ex : Toyota Prius 2012" value={form.vehicle} onChange={set("vehicle")} /></div>
              <div className="sm:col-span-2"><label className="label">Message</label><textarea className="input min-h-32" value={form.message} onChange={set("message")} /></div>
              <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="h-4 w-4 accent-emerald-500" checked={form.wants_callback} onChange={set("wants_callback")} /> Je souhaite être rappelé(e)</label>
              <div className="sm:col-span-2"><ErrorBox error={error} /></div>
              <button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? "Envoi…" : "Envoyer"}</button>
            </form>
          )}
        </div>
        <div className="space-y-4">
          {[[Phone, "Téléphone", PHONE, PHONE_HREF], [Mail, "Email", EMAIL, `mailto:${EMAIL}`], [Clock, "Disponibilité", "Réponse rapide, 7j/7"], [Bot, "Assistant IA", "Décroche 24h/24 et transmet votre demande"]].map(([I, l, v, href]) => (
            <a key={l} href={href} className="card flex items-center gap-4 p-5 transition hover:border-brand-500">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-500 text-white"><I size={18} /></span>
              <span><span className="block text-xs text-slate-500">{l}</span><span className="font-semibold">{v}</span></span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
