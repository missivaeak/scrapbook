"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = makeStore;
const uuid_1 = require("uuid");
const schema_1 = require("../database/schema");
const drizzle_orm_1 = require("drizzle-orm");
const client_1 = require("@libsql/client");
class OnInstructionError extends Error {
}
;
function makeStore(db) {
    const itemAddHandler = function (instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            if (!instruction.item.persist) {
                return;
            }
            yield db.insert(schema_1.itemTable).values({
                id: instruction.item.id,
                type: instruction.item.type,
                payload: instruction.item.payload,
                coordinate_x: instruction.item.coordinates.x,
                coordinate_y: instruction.item.coordinates.y,
                colour: (_a = instruction.item.colour) !== null && _a !== void 0 ? _a : "",
                collision: instruction.item.collision
            });
        });
    };
    const itemModifyHandler = function (instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!instruction.item.persist) {
                yield db.delete(schema_1.itemTable).where((0, drizzle_orm_1.eq)(schema_1.itemTable.id, instruction.id));
                return;
            }
            const item = instruction.item;
            yield db.update(schema_1.itemTable).set(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({}, (Boolean(item.collision) && { collision: item.collision })), (Boolean(item.colour) && { colour: item.colour })), (Boolean(item.type) && { type: item.type })), (Boolean(item.payload) && { payload: item.payload })), (Boolean(item.coordinates) && {
                coordinate_x: item.coordinates.x,
                coordinate_y: item.coordinates.y
            }))).where((0, drizzle_orm_1.eq)(schema_1.itemTable.id, instruction.id));
        });
    };
    const itemMoveHandler = function (instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            yield db.update(schema_1.itemTable).set({
                coordinate_x: instruction.coordinates.x,
                coordinate_y: instruction.coordinates.y
            }).where((0, drizzle_orm_1.eq)(schema_1.itemTable.id, instruction.id));
        });
    };
    const itemRemoveHandler = function (instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            yield db.delete(schema_1.itemTable).where((0, drizzle_orm_1.eq)(schema_1.itemTable.id, instruction.id));
        });
    };
    const chatMessageAddHandler = function (instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            yield db.insert(schema_1.chatMessageTable).values({
                id: instruction.chatMessage.id,
                from: instruction.chatMessage.from,
                to: instruction.chatMessage.to,
                message: instruction.chatMessage.message,
            });
        });
    };
    const noteAddHandler = function (instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            yield db.insert(schema_1.noteTable).values({
                id: instruction.note.id,
                label: instruction.note.label,
                content: instruction.note.content
            });
        });
    };
    const noteModifyHandler = function (instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            yield db.update(schema_1.noteTable).set(Object.assign(Object.assign({}, (Boolean(instruction.note.label) && { label: instruction.note.label })), (Boolean(instruction.note.content) && { content: instruction.note.content }))).where((0, drizzle_orm_1.eq)(schema_1.noteTable.id, instruction.id));
        });
    };
    const noteRemoveHandler = function (instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            yield db.delete(schema_1.noteTable).where((0, drizzle_orm_1.eq)(schema_1.noteTable.id, instruction.id));
        });
    };
    const queryHandler = function (instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            switch (instruction.query) {
                case "item":
                    return yield queryItems(returnInstructionsCallback);
                case "chat":
                    return yield queryChatMessages(returnInstructionsCallback);
                case "note":
                    return yield queryNotes(returnInstructionsCallback);
                default:
                    throw new OnInstructionError(`Unknown query type: ${instruction.query}`);
            }
        });
    };
    const queryItems = function (returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.select().from(schema_1.itemTable);
            const instructions = [];
            for (const row of result) {
                instructions.push({
                    type: 'item.add',
                    /** @ts-expect-error */
                    item: Object.assign(Object.assign({ id: row.id, coordinates: {
                            x: row.coordinate_x,
                            y: row.coordinate_y
                        }, type: row.type, payload: row.payload }, (Boolean(row.colour) && { colour: row.colour })), (Boolean(row.collision) && { collision: row.collision }))
                });
            }
            returnInstructionsCallback(instructions);
        });
    };
    const queryChatMessages = function (returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.select().from(schema_1.chatMessageTable);
            const instructions = [];
            for (const row of result) {
                instructions.push({
                    type: 'chat.add',
                    chatMessage: {
                        id: row.id,
                        from: row.from,
                        to: row.to,
                        message: row.message
                    }
                });
            }
            returnInstructionsCallback(instructions);
        });
    };
    const queryNotes = function (returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.select().from(schema_1.noteTable);
            const instructions = [];
            for (const row of result) {
                instructions.push({
                    type: 'note.add',
                    note: {
                        id: row.id,
                        label: row.label,
                        content: row.content
                    }
                });
            }
            returnInstructionsCallback(instructions);
        });
    };
    return function onInstruction(instruction, returnInstructionsCallback) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                switch (instruction.type) {
                    case "item.add":
                        return yield itemAddHandler(instruction, returnInstructionsCallback);
                    case "item.modify":
                        return yield itemModifyHandler(instruction, returnInstructionsCallback);
                    case "item.move":
                        return yield itemMoveHandler(instruction, returnInstructionsCallback);
                    case "item.remove":
                        return yield itemRemoveHandler(instruction, returnInstructionsCallback);
                    case "chat.add":
                        return yield chatMessageAddHandler(instruction, returnInstructionsCallback);
                    case "note.add":
                        return yield noteAddHandler(instruction, returnInstructionsCallback);
                    case "note.modify":
                        return yield noteModifyHandler(instruction, returnInstructionsCallback);
                    case "note.remove":
                        return yield noteRemoveHandler(instruction, returnInstructionsCallback);
                    case "query":
                        return yield queryHandler(instruction, returnInstructionsCallback);
                    default:
                        throw new OnInstructionError(`No handler for instruction`);
                }
            }
            catch (error) {
                const errorMessage = getErrorMessage(error);
                if (error instanceof Error) {
                    const message = `Error when handling instruction ${JSON.stringify(instruction)}: ${errorMessage}`;
                    returnInstructionsCallback([makeErrorInstruction(message)]);
                }
            }
        });
    };
}
function getErrorMessage(error) {
    if ((error === null || error === void 0 ? void 0 : error.cause) instanceof client_1.LibsqlError) {
        return error.cause.toString();
    }
    if (error instanceof Error) {
        return error.toString();
    }
    return "Unknown error";
}
function makeErrorInstruction(error) {
    return {
        type: 'chat.add',
        chatMessage: {
            id: (0, uuid_1.v4)(),
            from: "error",
            to: "",
            message: error
        }
    };
}
