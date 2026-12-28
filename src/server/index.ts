import "dotenv/config";
import { createServer } from "node:http";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { DB_FILE_NAME, PORT } from "./constants";
import * as schema from "./database/schema";
import makeOnRequest from "./makeOnRequest";
import makeSocket from "./makeSocket";
import makeStore from "./makeStore";

const db = drizzle(DB_FILE_NAME, { schema });

async function start() {
  await migrate(db, { migrationsFolder: join(__dirname, "..", "drizzle") });

  const onInstruction = makeStore(db);
  console.log(`Starting server`);
  const server = createServer();

  const secret = crypto.randomUUID();

  console.info(`Starting WebSocket`);
  const { onUpgrade, close: closeSocket } = makeSocket(onInstruction, secret);

  server.on("upgrade", onUpgrade);
  server.on("request", makeOnRequest(join(__dirname, "index.html"), secret));

  process.on("exit", (_code) => {
    closeSocket();
    server.close();
    server.closeAllConnections();
  });

  console.log(`Listening on port ${PORT}`);
  server.listen(PORT);
}

start().catch((error) => {
  console.error("Server startup failed", error);
  process.exit(1);
});
