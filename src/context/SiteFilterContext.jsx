/* Back-office: which website(s) the manager is looking at. "" = all 3 sites. */
import { createContext, useContext, useEffect, useState } from "react";
import { SITE_FILTER_KEY, bo } from "../lib/api";

const KEY = SITE_FILTER_KEY;
const Ctx = createContext({ site: "", setSite: () => {}, sites: [], params: {} });
export const useSiteFilter = () => useContext(Ctx);

export const SITE_STYLE = {
  voltcare: { dot: "#2F5BFF", cls: "bg-[#EEF2FF] text-[#1E40D6]" },
  hybervolt: { dot: "#16A34A", cls: "bg-[#E8F7EE] text-[#0F6B32]" },
  bsdepower: { dot: "#F97316", cls: "bg-[#FFF1E6] text-[#9A3A06]" },
};

export function SiteFilterProvider({ children }) {
  const [site, setSiteState] = useState(() => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } });
  const [sites, setSites] = useState([]);
  useEffect(() => { bo.sites().then(setSites).catch(() => {}); }, []);
  const setSite = (s) => { setSiteState(s); try { localStorage.setItem(KEY, s); } catch { /* ignore */ } };
  return <Ctx.Provider value={{ site, setSite, sites, params: site ? { site } : {} }}>{children}</Ctx.Provider>;
}

export function siteName(sites, slug) {
  return sites.find((s) => s.slug === slug)?.name || slug;
}
