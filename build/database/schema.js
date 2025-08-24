"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatMessageTable = exports.noteTable = exports.collisionRelations = exports.collisionTable = exports.itemRelations = exports.itemTable = void 0;
const sqlite_core_1 = require("drizzle-orm/sqlite-core");
const drizzle_orm_1 = require("drizzle-orm");
exports.itemTable = (0, sqlite_core_1.sqliteTable)("item", {
    id: (0, sqlite_core_1.text)().primaryKey(),
    coordinate_x: (0, sqlite_core_1.real)().notNull(),
    coordinate_y: (0, sqlite_core_1.real)().notNull(),
    rotation: (0, sqlite_core_1.real)().notNull(),
    colour: (0, sqlite_core_1.text)(),
    secondary_colour: (0, sqlite_core_1.text)(),
    type: (0, sqlite_core_1.text)().notNull().$type(),
    payload: (0, sqlite_core_1.blob)({ mode: 'json' }).notNull().$type()
});
exports.itemRelations = (0, drizzle_orm_1.relations)(exports.itemTable, ({ one }) => ({
    collision: one(exports.collisionTable)
}));
exports.collisionTable = (0, sqlite_core_1.sqliteTable)('collision', {
    id: (0, sqlite_core_1.integer)().primaryKey({ autoIncrement: true }),
    item_id: (0, sqlite_core_1.text)().references(() => exports.itemTable.id),
    shape: (0, sqlite_core_1.blob)({ mode: 'json' }).notNull().$type(),
    offset_x: (0, sqlite_core_1.real)(),
    offset_y: (0, sqlite_core_1.real)(),
    rotation: (0, sqlite_core_1.real)()
});
exports.collisionRelations = (0, drizzle_orm_1.relations)(exports.collisionTable, ({ one }) => ({
    item: one(exports.itemTable, { fields: [exports.collisionTable.item_id], references: [exports.itemTable.id] })
}));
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
