import { defineConfig, type Connect } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function usePricingDirectory(server: { middlewares: Connect.Server }) {
  server.middlewares.use((request, response, next) => {
    const url = request.url ?? "";
    if (!/^\/pricing(?:\?|$)/.test(url)) return next();
    response.writeHead(308, { Location: url.replace("/pricing", "/pricing/") });
    response.end();
  });
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "pricing-directory",
      configureServer: usePricingDirectory,
      configurePreviewServer: usePricingDirectory,
    },
  ],
  build: {
    rolldownOptions: {
      input: { replay: "index.html", pricing: "pricing/index.html" },
    },
  },
});
