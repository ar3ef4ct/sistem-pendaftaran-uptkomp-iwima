import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

export default defineConfig(({ command }) => ({
  base: "/",
  plugins: [react(), svgr({
    svgrOptions: {
      exportType: "default",
      ref: true,
      svgo: false,
      titleProp: true
    },
    include: "**/*.svg",
  })],
  server: {
    port: 5173,
    host: '0.0.0.0'
  },
}));
