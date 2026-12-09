import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8081,
    proxy: {
      // /makeline/orders -> makeline-service /api/orders
      "/makeline": {
        target: process.env.MAKELINE_SERVICE_URL || "http://localhost:3001",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/makeline/, "/api"),
      },
      // /analytics/traffic -> event-service /api/analytics/traffic
      "/analytics": {
        target: process.env.EVENT_SERVICE_URL || "http://localhost:3003",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/analytics/, "/api/analytics"),
      },
    },
  },
});
