import { sqliteTable, text, real, integer, blob } from "drizzle-orm/sqlite-core";
import { Item } from "../types/Item";

export const itemTable = sqliteTable("item", {
  id: text().primaryKey(),
  coordinate_x: real().notNull(),
  coordinate_y: real().notNull(),
  colour: text(),
  collision: blob({ mode: 'json' }).$type<Item['collision']>(),
  type: text().notNull().$type<Item['type']>(),
  payload: blob({ mode: 'json' }).notNull().$type<Item['payload']>()
});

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

