import { readFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "./envVars";

export default function makeOnRequest(pagePath: string) {
  return async function onRequest(
    _request: IncomingMessage,
    response: ServerResponse,
  ) {
    const page = await readFile(pagePath).catch(() => null);
    if (!page) {
      response.writeHead(500).end("Scrapbook page unavailable");
      return;
    }
    const token = jwt.sign(
      { access: "granted", id: crypto.randomUUID() },
      JWT_SECRET,
    );
    response.setHeader("Content-Type", "text/html");
    response.setHeader("Set-Cookie", [`access-token=${token}`]);
    response.end(page);
  };
}
