import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ErrorBox, Logo } from "../../components/ui";

const CELLS = Array.from({ length: 24 }, (_, i) => i);

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  if (user?.is_admin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await login(email, password); navigate("/admin"); } catch (err) { setError(err); } finally { setBusy(false); }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#2F5BFF] via-[#2449E0] to-[#1733B0] p-12 text-white lg:flex lg:flex-col">
        <div className="flex items-center gap-2.5 text-[18px] font-extrabold tracking-[-0.03em]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25">⚡</span> VoltCare
        </div>
        <div className="my-auto">
          <div className="grid w-fit grid-cols-6 gap-2.5 [transform:perspective(900px)_rotateX(28deg)_rotateZ(-8deg)]">
            {CELLS.map((i) => (
              <motion.span key={i} className="h-11 w-11 rounded-lg ring-1 ring-white/25"
                initial={{ backgroundColor: "rgba(255,255,255,.10)" }}
                animate={{ backgroundColor: ["rgba(255,255,255,.10)", i % 7 === 3 ? "rgba(253,186,116,.95)" : "rgba(255,255,255,.55)", "rgba(255,255,255,.18)"] }}
                transition={{ duration: 3.2, delay: (i % 6) * 0.12 + Math.floor(i / 6) * 0.2, repeat: Infinity, repeatDelay: 1.4 }} />
            ))}
          </div>
          <h2 className="mt-14 max-w-md text-[40px] font-extrabold leading-[1.05] tracking-[-0.04em]">Toute l'activité de l'atelier, au même endroit.</h2>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-white/75">Leads, appels analysés par l'IA, devis, factures, agenda et finances.</p>
        </div>
        <p className="text-[13px] text-white/55">© 2026 VoltCare · Espace réservé à l'équipe</p>
      </div>

      <div className="grid place-items-center p-6">
        <motion.form onSubmit={submit} className="w-full max-w-[380px]" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-8 text-[30px] font-extrabold tracking-[-0.035em] lg:mt-0">Administration</h1>
          <p className="mt-1.5 text-[15px] text-ink/55">Connectez-vous pour accéder au back-office.</p>
          <div className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-ink/70">Email</span>
              <div className="relative"><Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
                <input required type="email" autoComplete="username" className="w-full rounded-xl bg-white py-3 pl-10 pr-3 text-[15px] outline-none ring-1 ring-ink/[.14] focus:ring-2 focus:ring-brand-600/50" placeholder="vous@voltcare.fr" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-ink/70">Mot de passe</span>
              <div className="relative"><Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
                <input required type="password" autoComplete="current-password" className="w-full rounded-xl bg-white py-3 pl-10 pr-3 text-[15px] outline-none ring-1 ring-ink/[.14] focus:ring-2 focus:ring-brand-600/50" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            </label>
            <ErrorBox error={error} />
            <button className="w-full rounded-xl bg-brand-600 py-3 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(47,91,255,.8)] transition hover:bg-brand-700 disabled:opacity-60" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
