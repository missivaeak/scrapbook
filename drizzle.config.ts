import { defineConfig } from "drizzle-kit";
import { DB_FILE_NAME } from "./src/server/constants";

export default defineConfig({
  out: "./drizzle",
  schema: "./src/server/database/schema.ts",
  dialect: "sqlite",
  dbCredentials: {
    url: DB_FILE_NAME,
  },
});
