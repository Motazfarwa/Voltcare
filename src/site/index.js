/* Per-site navbar, footer and home page. Inner pages (shop, diagnostic, guides…) are shared and
   take the site's look from its design tokens (themes.css). */
import { lazy } from "react";
import VoltHome from "../pages/Home";
import { SITE } from "./config";
import VoltNavbar from "../components/Navbar";
import VoltFooter from "../components/Footer";
import AmpereNavbar from "./ampere/Navbar";
import AmpereFooter from "./ampere/Footer";
import CelliaNavbar from "./cellia/Navbar";
import CelliaFooter from "./cellia/Footer";

const PARTS = {
  voltcare: { Navbar: VoltNavbar, Footer: VoltFooter, Home: VoltHome },
  ampere: { Navbar: AmpereNavbar, Footer: AmpereFooter, Home: lazy(() => import("./ampere/Home")) },
  cellia: { Navbar: CelliaNavbar, Footer: CelliaFooter, Home: lazy(() => import("./cellia/Home")) },
};
const parts = PARTS[SITE.slug] || PARTS.voltcare;

export const SiteNavbar = parts.Navbar;
export const SiteFooter = parts.Footer;
export const SiteHome = parts.Home;
