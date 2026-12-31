import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { PHOTOS } from "../site/photos";
import { Photo } from "../site/media";
import { Bot, CheckCircle2, Clock, Mail, Phone } from "lucide-react";
import { api } from "../lib/api";
import { EMAIL, PHONE, PHONE_HREF } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import { ErrorBox, PageHeader } from "../components/ui";

const TYPES = [["diagnostic", "Diagnostic batterie"], ["reparation", "Réparation"], ["remplacement", "Remplacement / achat"], ["devis", "Devis"], ["autre", "Autre question"]];

export default function Contact() {
  const { vehicle } = useVehicle();
  const [form, setForm] = useState({ name: "", email: "", phone: "", postal_code: "", city: "", request_type: "diagnostic", vehicle: vehicle?.label || "", message: "", wants_callback: true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
     try {
      await api.contact(form);
      navigate("/merci", { state: { kind: "contact", firstName: form.name.trim().split(" ")[0], vehicle: form.vehicle } });
    } catch (err) { setError(err); setBusy(false); }
  };

  return (
    <>
      <PageHeader chip="Contact" title="Parlons de votre" highlight="batterie"
        subtitle="Une question, un devis, un diagnostic ? Écrivez-nous ou appelez directement un conseiller de l'atelier.">
        <a href={PHONE_HREF} className="btn-primary px-6 py-4"><Phone size={18} /> Nous appeler</a>
      </PageHeader>
      <section className="container-x grid gap-8 py-12 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .2 }} className="card p-6 sm:p-8 lg:col-span-2">
          {done ? (
            <motion.div initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} className="py-12 text-center">
              <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 220, damping: 14, delay: .1 }}
                className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-brand-600 text-white shadow-glow"><CheckCircle2 size={48} /></motion.div>
              <h2 className="mt-6 text-[28px] font-bold">Message envoyé</h2>
              <p className="mt-2 text-ink/65">Merci ! Nous revenons vers vous très rapidement.</p>
            </motion.div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Nom complet *</label><input required className="input" placeholder="Votre nom" value={form.name} onChange={set("name")} /></div>
              <div><label className="label">Email *</label><input required type="email" className="input" placeholder="vous@email.com" value={form.email} onChange={set("email")} /></div>
              <div><label className="label">Téléphone *</label><input required className="input" placeholder="06 00 00 00 00" value={form.phone} onChange={set("phone")} /></div>
              <div><label className="label">Code postal</label><input className="input" inputMode="numeric" autoComplete="postal-code" placeholder="75011" value={form.postal_code} onChange={set("postal_code")} /></div>
              <div><label className="label">Ville</label><input className="input" value={form.city} onChange={set("city")} /></div>
              <div><label className="label">Type de demande</label>
                <select className="input" value={form.request_type} onChange={set("request_type")}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
              <div><label className="label">Véhicule</label><input className="input" placeholder="Ex : Toyota Prius 2012" value={form.vehicle} onChange={set("vehicle")} /></div>
              <div className="sm:col-span-2"><label className="label">Message</label><textarea className="input min-h-32" value={form.message} onChange={set("message")} /></div>
              <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="h-4 w-4 accent-[#2340E6]" checked={form.wants_callback} onChange={set("wants_callback")} /> Je souhaite être rappelé(e)</label>
              <div className="sm:col-span-2"><ErrorBox error={error} /></div>
              <button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? "Envoi…" : "Envoyer"}</button>
            </form>
          )}
        </motion.div>
        <div className="space-y-4">
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .7, delay: .3 }} className="overflow-hidden rounded-panel shadow-soft">
            <Photo src={PHOTOS.workshop} alt="Notre atelier" art="workshop" zoom className="aspect-[16/10]" />
          </motion.div>
          {[[Phone, "Téléphone", PHONE, PHONE_HREF], [Mail, "Email", EMAIL, `mailto:${EMAIL}`], [Clock, "Disponibilité", "Réponse rapide, 7j/7"], [Bot, "Assistant IA du site", "Répond par écrit 24h/24"]].filter(([, , v]) => v).map(([I, l, v, href], i) => (
            <motion.a key={l} href={href} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .6, delay: .4 + i * .08 }} whileHover={{ x: 6 }} className="card flex items-center gap-4 p-5 transition hover:shadow-lift">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white"><I size={18} /></span>
              <span><span className="block text-xs text-ink/55">{l}</span><span className="font-semibold">{v}</span></span>
            </motion.a>
          ))}
        </div>
      </section>
    </>
  );
}
