import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Resolve the `@/*` -> `src/*` alias from tsconfig natively (Vite built-in).
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    // Unit + contract tests live next to source as *.test.ts(x). The e2e/
    // Playwright specs are a separate runner and must not be picked up here.
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
