import { defineConfig } from "vite";

export default defineConfig({
  build: {
    ssr: "src/server/index.ts",
    target: "node22",
    outDir: "build",
    emptyOutDir: false,
    rolldownOptions: {
      output: { format: "cjs", entryFileNames: "index.js" },
    },
  },
});
