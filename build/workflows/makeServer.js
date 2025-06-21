"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = makeServer;
const ws_1 = require("ws");
const constants_1 = require("../constants");
function makeServer({ port, onInstruction }) {
    const wss = new ws_1.WebSocketServer({ port });
    const broadcast = function (ws, message) {
        wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === ws_1.WebSocket.OPEN) {
                client.send(message, { binary: false });
            }
        });
    };
    const makeOnMessage = function (ws) {
        return function onMessage(message) {
            try {
                const instruction = JSON.parse(message.toString());
                if (!constants_1.NO_BROADCAST_TYPES.includes(instruction.type)) {
                    broadcast(ws, message);
                }
                onInstruction(instruction, (returnInstructions) => {
                    for (const returnInstruction of returnInstructions) {
                        ws.send(JSON.stringify(returnInstruction), { binary: false });
                    }
                });
            }
            catch (e) {
                if (e instanceof Error) {
                    ws.send(e.message, { binary: false });
                }
                console.error(e);
            }
        };
    };
    console.info(`Starting Websocket server, listening on port ${constants_1.WS_PORT}`);
    wss.on('connection', (ws, req) => {
        console.info(`Connection from ${req.socket.remoteAddress}`);
        ws.on('error', console.error);
        ws.on('close', () => console.info(`Connection closed from ${req.socket.remoteAddress}`));
        ws.on('message', makeOnMessage(ws));
    });
}
