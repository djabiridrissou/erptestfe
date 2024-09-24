import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    outDir: "build",
  },
  preview: {
    port: 8090,
    strictPort: true,
  },
  server: {
    port: 8090,
    strictPort: true,
    host: true,
    // origin: "http://0.0.0.0:9090",
  },
});
