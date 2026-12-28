import { resolve } from "node:path";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  root: "src/scrapbook",
  resolve: { alias: { "@": resolve("src"), events: "events/" } },
  define: {
    "process.env.NEXT_PUBLIC_SCRAPBOOK_WS_SERVER":
      JSON.stringify(process.env.NEXT_PUBLIC_SCRAPBOOK_WS_SERVER) ?? "undefined",
  },
  plugins: [viteSingleFile()],
  build: { outDir: resolve("build"), emptyOutDir: false },
});
