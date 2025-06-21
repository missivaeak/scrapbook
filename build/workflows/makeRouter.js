"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = makeRouter;
class MessageHandlerError extends Error {
}
;
const BROADCAST_MESSAGE_TYPES = ["add", "modify", "move", "remove"];
function makeRouter({ put, get, remove }) {
    const messageHandler = function (message, broadcastCallback) {
        const payload = JSON.parse(message.toString());
        if (BROADCAST_MESSAGE_TYPES.includes(payload.type)) {
            broadcastCallback(message);
        }
        switch (payload.type) {
            case "add":
            case "modify":
            case "move":
                return put(payload);
            case "remove":
                return remove(payload.item.id);
            default:
                throw new MessageHandlerError();
        }
    };
    return {
        messageHandler
    };
}
