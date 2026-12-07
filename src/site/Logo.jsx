import { SITE } from "./config";

function VoltCareLogo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2F5BFF" /><stop offset="1" stopColor="#0EA5E9" /></linearGradient>
        </defs>
        <rect x="1" y="1" width="26" height="26" rx="9" fill="url(#lg)" />
        <path d="M15.3 6 8.6 15.4h4.7l-1.1 6.8 7.2-9.9h-4.8z" fill="#FFFFFF" />
      </svg>
      <span className="font-display text-[18px] font-extrabold tracking-[-0.03em]">VoltCare</span>
    </span>
  );
}

/** Ampère Atelier: a yellow equipment tag with a bolt, condensed wordmark. */
function AmpereLogo({ light = false }) {
  const ink = light ? "#FFFFFF" : "#12265C";
  return (
    <span className="flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect x="9" y="2" width="6" height="4" rx="1.5" fill={light ? "#FFFFFF" : "#12265C"} />
        <rect x="19" y="2" width="6" height="4" rx="1.5" fill={light ? "#FFFFFF" : "#12265C"} />
        <rect x="2" y="5" width="30" height="26" rx="7" fill="#FFC400" />
        <path d="M18.6 9.5 11 19.6h5.2l-1.3 6.4 7.6-10.2h-5.2z" fill="#12265C" />
      </svg>
      <span className="leading-none" style={{ color: ink }}>
        <span className="block text-[20px] font-extrabold tracking-[-0.02em]">Ampère</span>
        <span className="mt-0.5 block text-[11px] font-semibold tracking-[0.04em] opacity-70">Batteries auto</span>
      </span>
    </span>
  );
}

/** Cellia: a battery cell with a heartbeat, soft lowercase wordmark. */
function CelliaLogo({ light = false }) {
  return (
    <span className="flex items-center gap-2">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="6" width="24" height="20" rx="8" fill={light ? "#FFFFFF" : "#0D7668"} />
        <rect x="27" y="12.5" width="3" height="7" rx="1.5" fill={light ? "#FFFFFF" : "#0D7668"} />
        <path d="M7 16.5h4.2l2-4.6 3.2 9 2.2-4.4H23" fill="none" stroke={light ? "#0D7668" : "#B9F0E0"} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="leading-none" style={{ color: light ? "#FFFFFF" : "rgb(var(--ink))" }}>
        <span className="block font-display text-[23px] font-bold tracking-[-0.045em]">cellia</span>
        <span className="block text-[11px] font-medium opacity-60">batteries auto</span>
      </span>
    </span>
  );
}

export default function Logo(props) {
  if (SITE.slug === "ampere") return <AmpereLogo {...props} />;
  if (SITE.slug === "cellia") return <CelliaLogo {...props} />;
  return <VoltCareLogo {...props} />;
}
