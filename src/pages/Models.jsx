import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useFetch } from "../lib/useFetch";
import { POWERTRAIN, years } from "../lib/format";
import { CarIllustration, ErrorBox, PageHeader, Spinner } from "../components/ui";

export default function Models() {
  const { data: brands, loading, error } = useFetch(() => api.brands());
  const [brand, setBrand] = useState(null);
  const [models, setModels] = useState(null);

  useEffect(() => { if (brands?.length && !brand) setBrand(brands[0]); }, [brands, brand]);
  useEffect(() => { if (brand) { setModels(null); api.brandModels(brand.slug).then(setModels); } }, [brand]);

  return (
    <>
      <PageHeader chip="Modèles" title="Tous les véhicules" highlight="compatibles"
        subtitle="Hybrides, hybrides rechargeables et 100 % électriques : retrouvez les caractéristiques de batterie de votre modèle." />
      <section className="container-x py-12">
        <ErrorBox error={error} />
        {loading ? <Spinner /> : (
          <div className="flex flex-wrap gap-2">
            {brands.map((b) => (
              <button key={b.id} onClick={() => setBrand(b)} className={`rounded-xl border px-4 py-2 text-sm font-semibold ${brand?.id === b.id ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 bg-white"}`}>
                {b.name} <span className="font-normal text-slate-400">{b.model_count}</span>
              </button>
            ))}
          </div>
        )}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {brand && !models && <Spinner />}
          {models?.map((m) => (
            <Link key={m.id} to={`/modeles/${m.slug}`} className="card overflow-hidden transition hover:-translate-y-1 hover:shadow-soft">
              <div className="bg-slate-50 p-5"><CarIllustration body={m.body_type} className="h-24 w-full" /></div>
              <div className="p-5">
                <div className="text-lg font-bold">{brand.name} {m.name}</div>
                <div className="text-sm text-slate-500">{m.body_type} · {years(m)}</div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="chip">{POWERTRAIN[m.powertrain]}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold">{m.battery_kwh} kWh · {m.battery_voltage} V</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
