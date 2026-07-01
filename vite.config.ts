import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    proxy: {
      "/serpapi": {
        target: "https://serpapi.com",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/serpapi/, ""),
        timeout: 60000,
        proxyTimeout: 60000,
      },
      "/greenapi": {
        target: "https://api.green-api.com",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/greenapi/, ""),
        timeout: 60000,
        proxyTimeout: 60000,
      },
    },
  },
});
