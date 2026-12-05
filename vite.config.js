import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const wordpressTarget =
  process.env.VITE_WP_BASE_URL || "http://uepdates.development";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    proxy: {
      "/wp-json": {
        target: wordpressTarget,
        changeOrigin: true,
      },
      "/wp-content": {
        target: wordpressTarget,
        changeOrigin: true,
      },
      "/wp-includes": {
        target: wordpressTarget,
        changeOrigin: true,
      },
    },
  },
});
