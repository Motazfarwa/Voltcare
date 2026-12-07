import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="container-x py-24 text-center">
      <div className="text-7xl font-semibold text-gradient">404</div>
      <p className="mt-3 text-ink/65">Cette page n’existe pas ou a été déplacée.</p>
      <Link to="/" className="btn-primary mt-6">Retour à l'accueil</Link>
    </section>
  );
}
