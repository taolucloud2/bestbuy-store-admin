import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Backend URL for local development. In Docker/AKS, nginx does this proxying instead.
const MAKELINE_SERVICE_URL =
  process.env.MAKELINE_SERVICE_URL || "http://localhost:3001";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8081,
    proxy: {
      // /makeline/orders -> makeline-service "/api/orders"
      "/makeline": {
        target: MAKELINE_SERVICE_URL,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/makeline/, "/api"),
      },
    },
  },
});
