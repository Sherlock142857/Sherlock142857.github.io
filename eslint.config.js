import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import ts from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig(
  globalIgnores([".local/", ".astro/", "dist/", "test-results/", "playwright-report/"]),
  js.configs.recommended,
  ...ts.configs.recommended,
  ...astro.configs.recommended,
);
