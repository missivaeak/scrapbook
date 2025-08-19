import { sqliteTable, text, real, integer, blob } from "drizzle-orm/sqlite-core";
import { Collision, Item } from "../types/Item";
import { relations } from "drizzle-orm";

export const itemTable = sqliteTable("item", {
  id: text().primaryKey(),
  coordinate_x: real().notNull(),
  coordinate_y: real().notNull(),
  rotation: real().notNull(),
  colour: text(),
  secondary_colour: text(),
  type: text().notNull().$type<Item['type']>(),
  payload: blob({ mode: 'json' }).notNull().$type<Item['payload']>()
});

export const itemRelations = relations(itemTable, ({ one }) => ({
  collision: one(collisionTable)
}))

export const collisionTable = sqliteTable('collision', {
  id: integer().primaryKey({ autoIncrement: true }),
  item_id: text().references(() => itemTable.id),
  shape: blob({ mode: 'json' }).notNull().$type<Collision['shape']>(),
  offset_x: real(),
  offset_y: real(),
  rotation: real()
});

export const collisionRelations = relations(collisionTable, ({ one }) => ({
  item: one(itemTable, { fields: [collisionTable.item_id], references: [itemTable.id] })
}))

export const noteTable = sqliteTable("note", {
  id: text().primaryKey(),
  label: text().notNull(),
  content: text().notNull()
});

export const chatMessageTable = sqliteTable("chat_message", {
  id: text().primaryKey(),
  from: text().notNull(),
  to: text().notNull(),
  message: text().notNull()
});

