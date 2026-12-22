import { defineConfig } from "vitest/config";
import tailwindcss from "@tailwindcss/vite";

const jsx = { runtime: "classic", pragma: "jsx", development: false };

export default defineConfig({
  plugins: [tailwindcss()],
  oxc: { jsx },
  // The dev server's dependency scan doesn't read the `oxc` option
  optimizeDeps: {
    rolldownOptions: { transform: { jsx } },
  },
  test: {
    environment: "happy-dom",
  },
});
