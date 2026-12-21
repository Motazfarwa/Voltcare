import { useEffect, useState } from "react";

/** Bandeau cookies (Consent Mode v2) : rien n'est mesuré tant que le visiteur n'a pas accepté. */
const KEY = "vc_consent";

function update(granted) {
  const v = granted ? "granted" : "denied";
  try { localStorage.setItem(KEY, v); } catch { /* stockage indisponible */ }
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
  }
}

export default function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { setShow(!localStorage.getItem(KEY)); } catch { setShow(true); }
  }, []);
  if (!show) return null;
  const choose = (granted) => { update(granted); setShow(false); };
  return (
    <div role="dialog" aria-label="Cookies" className="fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-xl rounded-2xl border border-ink/10 bg-white p-5 shadow-soft">
      <p className="text-sm text-ink/80">
        Nous utilisons des cookies pour mesurer l'efficacité de nos annonces. Vous pouvez accepter ou refuser.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-ghost flex-1" onClick={() => choose(false)}>Refuser</button>
        <button type="button" className="btn-primary flex-1" onClick={() => choose(true)}>Accepter</button>
      </div>
    </div>
  );
}
