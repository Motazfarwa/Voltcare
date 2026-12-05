import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Battery, Calendar, Cpu, Gauge } from "lucide-react";
import { api } from "../lib/api";
import { useFetch } from "../lib/useFetch";
import { POWERTRAIN, years } from "../lib/format";
import { useVehicle } from "../context/VehicleContext";
import ProductCard from "../components/ProductCard";
import { CarIllustration, ErrorBox, Spinner } from "../components/ui";

export default function ModelDetail() {
  const { slug } = useParams();
  const { data: m, loading, error } = useFetch(() => api.model(slug), [slug]);
  const [products, setProducts] = useState([]);
  const { setVehicle } = useVehicle();

  useEffect(() => {
    if (!m) return;
    api.modelProducts(m.id).then(setProducts).catch(() => {});
    setVehicle({ id: m.id, slug: m.slug, label: `${m.brand.name} ${m.name}`, brand: m.brand.name, model: m.name, powertrain: m.powertrain, year_start: m.year_start, battery_kwh: m.battery_kwh });
  }, [m]); // eslint-disable-line

  if (loading) return <Spinner />;
  if (error) return <div className="container-x py-12"><ErrorBox error={error} /></div>;

  const specs = [
    [Battery, "Capacité", `${m.battery_kwh} kWh`], [Gauge, "Tension", `${m.battery_voltage} V`],
    [Cpu, "Chimie", m.battery_chemistry], [Calendar, "Production", years(m)],
  ];
  return (
    <section className="container-x py-12">
      <Link to="/modeles" className="text-sm text-slate-500 hover:text-brand-700">← Tous les modèles</Link>
      <div className="mt-4 grid items-center gap-8 lg:grid-cols-2">
        <div className="card bg-gradient-to-br from-brand-50 to-white p-10"><CarIllustration body={m.body_type} className="w-full" /></div>
        <div>
          <span className="chip">{POWERTRAIN[m.powertrain]}</span>
          <h1 className="mt-3 text-4xl font-extrabold">{m.brand.name} {m.name}</h1>
          <p className="mt-2 text-slate-600">{m.body_type} · batterie {m.battery_chemistry}</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {specs.map(([Icon, l, v]) => (
              <div key={l} className="card p-4"><Icon size={18} className="text-brand-600" /><div className="mt-2 text-xs text-slate-500">{l}</div><div className="font-bold">{v}</div></div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={`/diagnostic?model=${m.id}`} className="btn-primary">Diagnostiquer ma {m.name} <ArrowRight size={16} /></Link>
            <Link to={`/boutique?model=${m.id}`} className="btn-ghost">Batteries compatibles</Link>
          </div>
        </div>
      </div>
      {products.length > 0 && (
        <>
          <h2 className="mt-16 text-2xl font-extrabold">Produits compatibles</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </>
      )}
    </section>
  );
}
