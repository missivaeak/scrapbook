"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const libsql_1 = require("drizzle-orm/libsql");
const constants_1 = require("./constants");
const makeServer_1 = __importDefault(require("./workflows/makeServer"));
const makeStore_1 = __importDefault(require("./workflows/makeStore"));
const db = (0, libsql_1.drizzle)(constants_1.DB_FILE_NAME);
const onInstruction = (0, makeStore_1.default)(db);
(0, makeServer_1.default)({
    port: constants_1.WS_PORT,
    onInstruction
});
