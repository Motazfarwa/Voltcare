import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "../../lib/api";
import { useFetch } from "../../lib/useFetch";
import { ErrorBox, Spinner } from "../../components/ui";
import CallsTable from "./CallsTable";

export default function Calls() {
  const [channel, setChannel] = useState("");
  const [hot, setHot] = useState(false);
  const { data, loading, error, reload } = useFetch(() => api.adminCalls({ channel, min_score: hot ? 70 : undefined }), [channel, hot]);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Appels & conversations IA</h1>
        <div className="flex flex-wrap gap-2">
          <select className="input w-auto py-2" value={channel} onChange={(e) => setChannel(e.target.value)}>
            <option value="">Tous les canaux</option><option value="phone">Téléphone</option><option value="web">Assistant web</option>
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm"><input type="checkbox" checked={hot} onChange={(e) => setHot(e.target.checked)} /> Chauds uniquement</label>
          <button onClick={reload} className="btn-ghost py-2"><RefreshCw size={16} /></button>
        </div>
      </div>
      <div className="mt-6"><ErrorBox error={error} />{loading ? <Spinner /> : <CallsTable calls={data} />}</div>
    </div>
  );
}
