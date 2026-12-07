import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// In dev, /api/* is proxied to FastAPI so the frontend and backend share one origin.
// Backend on another port? Put VITE_API_TARGET=http://localhost:8080 in frontend/.env
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react()],
    server: {
      proxy: { "/api": env.VITE_API_TARGET || "http://localhost:8000" },
    },
  };
});
