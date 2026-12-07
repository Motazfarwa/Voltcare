import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { ErrorBox, Spinner } from "../../components/ui";
import CallsTable from "./CallsTable";
import { PageHead } from "../../components/admin/kit";
import { useSiteFilter } from "../../context/SiteFilterContext";

export default function Calls() {
  const [channel, setChannel] = useState("");
  const [hot, setHot] = useState(false);
  const { site, params } = useSiteFilter();
  const { data, loading, error, reload } = useFetch(() => api.adminCalls({ channel, min_score: hot ? 70 : undefined, ...params }), [channel, hot, site]);
  return (
    <div>
      <PageHead title="Appels IA" sub="Chaque appel client ↔ conseiller est enregistré, transcrit, analysé par l'IA et le rapport est envoyé au gérant.">
          <select className="input w-auto py-2" value={channel} onChange={(e) => setChannel(e.target.value)}>
            <option value="">Tous les canaux</option><option value="phone">Téléphone</option><option value="web">Assistant web</option>
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-ink/10 bg-surface px-3 text-sm"><input type="checkbox" checked={hot} onChange={(e) => setHot(e.target.checked)} /> Chauds uniquement</label>
          <button onClick={reload} aria-label="Actualiser" className="btn-ghost py-2"><RefreshCw size={16} /></button>
      </PageHead>
      <div className="mt-6"><ErrorBox error={error} />{loading ? <Spinner /> : <CallsTable calls={data} />}</div>
    </div>
  );
}
