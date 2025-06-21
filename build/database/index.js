"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const libsql_1 = require("drizzle-orm/libsql");
const constants_1 = require("../constants");
const db = (0, libsql_1.drizzle)(constants_1.DB_FILE_NAME);
exports.db = db;
