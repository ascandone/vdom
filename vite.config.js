import { defineConfig } from "vitest/config";

export default defineConfig({
  oxc: {
    jsx: { runtime: "classic", pragma: "jsx", development: false },
  },
  test: {
    environment: "happy-dom",
  },
});
