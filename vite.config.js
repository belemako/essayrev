// vite.config.js
import { defineConfig } from "vite";

export default defineConfig({
  root: "./src/public", // where your static files live
  server: {
    port: 3000,
    open: true // automatically open in browser when running `npm run dev`
  },
  build: {
    outDir: "../../dist", // where built assets go
    emptyOutDir: true
  }
});
