"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatMessageTable = exports.noteTable = exports.itemTable = void 0;
const sqlite_core_1 = require("drizzle-orm/sqlite-core");
exports.itemTable = (0, sqlite_core_1.sqliteTable)("item", {
    id: (0, sqlite_core_1.text)().primaryKey(),
    coordinate_x: (0, sqlite_core_1.real)().notNull(),
    coordinate_y: (0, sqlite_core_1.real)().notNull(),
    colour: (0, sqlite_core_1.text)(),
    collision: (0, sqlite_core_1.blob)({ mode: 'json' }).$type(),
    type: (0, sqlite_core_1.text)().notNull().$type(),
    payload: (0, sqlite_core_1.blob)({ mode: 'json' }).notNull().$type()
});
exports.noteTable = (0, sqlite_core_1.sqliteTable)("note", {
    id: (0, sqlite_core_1.text)().primaryKey(),
    label: (0, sqlite_core_1.text)().notNull(),
    content: (0, sqlite_core_1.text)().notNull()
});
exports.chatMessageTable = (0, sqlite_core_1.sqliteTable)("chat_message", {
    id: (0, sqlite_core_1.text)().primaryKey(),
    from: (0, sqlite_core_1.text)().notNull(),
    to: (0, sqlite_core_1.text)().notNull(),
    message: (0, sqlite_core_1.text)().notNull()
});
