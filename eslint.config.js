import js from "@eslint/js"
import { defineConfig, globalIgnores } from "eslint/config"
import tseslint from "typescript-eslint"

export default defineConfig([
  // public/ holds plain scripts served as-is, outside the TypeScript build
  globalIgnores(["dist", "public"]),
  js.configs.recommended,
  tseslint.configs.recommended,
])
