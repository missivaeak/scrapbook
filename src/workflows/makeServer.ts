import { RawData, WebSocket, WebSocketServer } from "ws";
import jwt from 'jsonwebtoken';
import { NO_BROADCAST_TYPES, WS_PORT } from "../constants";
import { Instruction } from "../types/Instruction";
import { JWT_SECRET } from "../envVars";

type ServerProps = {
  port: number;
  onInstruction: (instruction: Instruction, onAsyncResponse: (instructions: Instruction[]) => void) => void;
}

export default function makeServer({ port, onInstruction }: ServerProps) {
  const wss = new WebSocketServer({ port });

  const broadcast = function (ws: WebSocket, message: RawData) {
    wss.clients.forEach((client) => {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(message, { binary: false });
      }
    });
  }

  const makeOnMessage = function (ws: WebSocket) {
    return function onMessage(message: RawData) {
      try {
        const instruction: Instruction = JSON.parse(message.toString())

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
  }

  console.info(`Starting Websocket server, listening on port ${WS_PORT}`);

  wss.on('connection', (ws, req) => {
    console.info(`Connection from ${req.socket.remoteAddress}`);

    if (!validate(ws.protocol)) {
      console.info('Connection unauthorized, closing')
      return ws.close(3000, 'Invalid or missing token');
    }

    console.log('Connection authorized');

    ws.on('error', console.error);
    ws.on('close', () => console.info(`Connection closed from ${req.socket.remoteAddress}`));
    ws.on('message', makeOnMessage(ws));
  });

  const kill = function () {
    wss.clients.forEach((socket) => {
      socket.close()
    })

    wss.close();
  }

  return { kill }
}

function validate(protocol: string | undefined) {
  const token = protocol ?? '';

  try {
    jwt.verify(token, JWT_SECRET);

    return true;
  } catch (e) {
    return false;
  }
}

