import 'dotenv/config';
import { drizzle } from 'drizzle-orm/libsql';
import { DB_FILE_NAME, WS_PORT } from './constants';
import * as schema from './database/schema';
import makeServer from './workflows/makeServer';
import makeStore from './workflows/makeStore';

const db = drizzle(DB_FILE_NAME, { schema });
const onInstruction = makeStore(db);

const server = makeServer({
  port: WS_PORT,
  onInstruction
})

process.on('exit', (code) => {
  server.kill();
})
