import { readdirSync } from "node:fs"
import { basename, resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

const appDir = resolve(import.meta.dirname, "app")

// Every index.html under app/ is its own page: app/flock-sim/index.html is
// served at /flock-sim/. The dev server finds these on its own, but the
// production build needs the full list up front.
const pages = readdirSync(appDir, { recursive: true, encoding: "utf8" })
  .filter((file) => basename(file) === "index.html")
  .map((file) => resolve(appDir, file))

export default defineConfig({
  root: appDir,
  publicDir: resolve(import.meta.dirname, "public"),
  plugins: [tailwindcss()],
  resolve: {
    alias: { "@/": `${import.meta.dirname}/` },
  },
  build: {
    outDir: resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
    rolldownOptions: { input: pages },
  },
})
