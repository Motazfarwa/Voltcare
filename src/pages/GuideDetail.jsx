import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowRight } from "lucide-react";
import { api } from "../lib/api";
import { useFetch } from "../lib/useFetch";
import { ErrorBox, Spinner } from "../components/ui";

export default function GuideDetail() {
  const { slug } = useParams();
  const { data: g, loading, error } = useFetch(() => api.guide(slug), [slug]);
  if (loading) return <Spinner />;
  if (error) return <div className="container-x py-12"><ErrorBox error={error} /></div>;
  return (
    <article className="container-x max-w-3xl py-12">
      <Link to="/guides" className="text-sm text-slate-500 hover:text-brand-700">← Tous les guides</Link>
      <span className="chip mt-6 capitalize">{g.category} · {g.read_minutes} min</span>
      <h1 className="mt-3 text-4xl font-extrabold">{g.title}</h1>
      <p className="mt-3 text-lg text-slate-600">{g.excerpt}</p>
      <div className="prose-guide mt-8"><ReactMarkdown remarkPlugins={[remarkGfm]}>{g.content}</ReactMarkdown></div>
      <div className="mt-12 rounded-2xl bg-gradient-to-r from-brand-700 to-brand-500 p-8 text-white">
        <h2 className="text-2xl font-bold">Un doute sur votre batterie ?</h2>
        <p className="mt-1 opacity-90">Pré-diagnostic gratuit en 2 minutes.</p>
        <Link to="/diagnostic" className="btn mt-4 bg-white text-brand-800">Démarrer <ArrowRight size={16} /></Link>
      </div>
    </article>
  );
}
