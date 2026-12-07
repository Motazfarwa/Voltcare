import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { VehicleProvider } from "./context/VehicleContext";
import "./index.css";
import { SITE } from "./site/config";

// One codebase, three websites: the active site picks its design tokens and fonts.
document.documentElement.dataset.site = SITE.slug;
document.title = SITE.title;
const FONTS = {
  voltcare: () => import("@fontsource-variable/plus-jakarta-sans/wght.css"),
  ampere: () => import("@fontsource-variable/archivo/standard.css"),
  cellia: () => Promise.all([import("@fontsource-variable/dm-sans/wght.css"), import("@fontsource-variable/bricolage-grotesque/standard.css")]),
};
(FONTS[SITE.slug] || FONTS.voltcare)();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <VehicleProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </VehicleProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
