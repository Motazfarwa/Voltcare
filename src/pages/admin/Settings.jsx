import { useEffect, useState } from "react";
import { Building2, Check, FileText, Landmark, Phone } from "lucide-react";
import { bo } from "../../lib/api";
import { useSiteFilter } from "../../context/SiteFilterContext";
import { SiteBadge } from "../../components/admin/kit";
import { ErrorBox } from "../../components/ui";
import { Btn, Field, Loading, PageHead, Panel, inputCls } from "../../components/admin/kit";

const SECTIONS = [
  [Building2, "Entreprise", "Apparaît sur les devis, factures et emails.", [["company_name", "Nom commercial"], ["legal_name", "Raison sociale"], ["siret", "SIRET"], ["vat_number", "N° de TVA intracommunautaire"], ["manager_name", "Prénom du gérant"]]],
  [Phone, "Coordonnées", "", [["address", "Adresse de l'atelier", 2], ["phone", "Téléphone"], ["email", "Email"]]],
  [FileText, "Devis & factures", "", [["vat_rate", "Taux de TVA par défaut (%)"], ["quote_validity_days", "Validité des devis (jours)"], ["payment_terms", "Conditions de paiement", 2]]],
  [Landmark, "Banque", "Imprimé en pied de facture.", [["iban", "IBAN", 2]]],
];

export default function Settings() {
  const { site, sites } = useSiteFilter();
  const [f, setF] = useState(null);
  const [err, setErr] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { bo.settings().then(setF).catch(setErr); }, []);
  if (!f) return err ? <ErrorBox error={err} /> : <Loading />;
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { setF(await bo.saveSettings(f)); setSaved(true); setTimeout(() => setSaved(false), 2200); } catch (x) { setErr(x); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save}>
      <PageHead title="Paramètres" sub={site ? "Informations de ce site : elles apparaissent sur ses devis, factures et emails." : "Informations communes. Choisissez un site en haut pour régler son nom, ses coordonnées et sa banque."}>
        <Btn disabled={busy}>{saved ? <><Check size={16} /> Enregistré</> : busy ? "Enregistrement…" : "Enregistrer"}</Btn>
      </PageHead>
      <ErrorBox error={err} />
      {sites.length > 1 && (
        <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-[14px] ring-1 ring-ink/[.06]">
          {site ? <>Vous modifiez <SiteBadge site={site} />. Un champ laissé vide reprend la valeur commune.</>
            : <>Vous modifiez les valeurs <b>communes aux {sites.length} sites</b>. Choisissez un site dans le menu du haut pour ses propres coordonnées.</>}
        </div>
      )}
      <div className="space-y-6">
        {SECTIONS.map(([Icon, title, sub, fields]) => (
          <Panel key={title}>
            <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
              <div><div className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={17} /></span><h2 className="text-[16px] font-bold">{title}</h2></div>{sub && <p className="mt-2 text-[13px] text-ink/50">{sub}</p>}</div>
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map(([k, label, span]) => (
                  <Field key={k} label={label} className={span === 2 ? "sm:col-span-2" : ""}>
                    <input className={inputCls} value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
                  </Field>
                ))}
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </form>
  );
}
