import type { IncomingMessage } from "node:http";
import type { Duplex } from "node:stream";
import jwt from "jsonwebtoken";
import { type RawData, WebSocket, WebSocketServer } from "ws";
import type { Instruction } from "../types/Instruction";
import { NO_BROADCAST_TYPES } from "./constants";

type InstructionCallback = (
  instruction: Instruction,
  onAsyncResponse: (instructions: Instruction[]) => void,
) => void;

export default function makeSocket(
  onInstruction: InstructionCallback,
  secret: string,
) {
  const wss = new WebSocketServer({ noServer: true });

  const broadcast = (ws: WebSocket, message: RawData) => {
    wss.clients.forEach((client) => {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(message, { binary: false });
      }
    });
  };

  const makeOnMessage = (ws: WebSocket) =>
    function onMessage(message: RawData) {
      try {
        const instruction = JSON.parse(message.toString()) as Instruction;

        if (!NO_BROADCAST_TYPES.includes(instruction.type)) {
          broadcast(ws, message);
        }

        onInstruction(instruction, (returnInstructions) => {
          for (const returnInstruction of returnInstructions) {
            ws.send(JSON.stringify(returnInstruction), { binary: false });
          }
        });
      } catch (e: unknown) {
        if (e instanceof Error) {
          ws.send(e.message, { binary: false });
        }

        console.error(e);
      }
    };

  wss.on("connection", (ws, req) => {
    console.info(`Connection from ${req.socket.remoteAddress}`);

    if (!validate(ws.protocol, secret)) {
      console.info("Connection unauthorized, closing");
      return ws.close(3000, "Invalid or missing token");
    }

    console.log("Connection authorized");

    ws.on("error", console.error);
    ws.on("close", () =>
      console.info(`Connection closed from ${req.socket.remoteAddress}`),
    );
    ws.on("message", makeOnMessage(ws));
  });

  function onUpgrade(request: IncomingMessage, socket: Duplex, head: Buffer) {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request, head);
    });
  }

  const close = () => {
    wss.clients.forEach((socket) => {
      socket.close();
    });

    wss.close();
  };

  return { close, onUpgrade };
}

function validate(protocol: string | undefined, secret: string) {
  const token = protocol ?? "";

  try {
    jwt.verify(token, secret);

    return true;
  } catch (e) {
    return false;
  }
}
