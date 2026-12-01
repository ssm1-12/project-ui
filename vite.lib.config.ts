import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import manifest from "./package.json" with { type: "json" };

const externalPackages = ["react", "react-dom", ...Object.keys(manifest.dependencies)];
export default defineConfig({
  plugins: [react(), tailwindcss()],
  publicDir: false,
  build: {
    lib: { entry: "src/build.ts", formats: ["es"], fileName: "index", cssFileName: "styles" },
    rolldownOptions: {
      external: (id) => externalPackages.some((pkg) => id === pkg || id.startsWith(pkg + "/")),
    },
  },
});
