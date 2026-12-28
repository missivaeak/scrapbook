-- Existing installations created with drizzle-kit push already have these tables.
CREATE TABLE IF NOT EXISTS `chat_message` (
	`id` text PRIMARY KEY NOT NULL,
	`from` text NOT NULL,
	`to` text NOT NULL,
	`message` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `collision` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`item_id` text,
	`shape` blob NOT NULL,
	`offset_x` real,
	`offset_y` real,
	`rotation` real,
	FOREIGN KEY (`item_id`) REFERENCES `item`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `item` (
	`id` text PRIMARY KEY NOT NULL,
	`coordinate_x` real NOT NULL,
	`coordinate_y` real NOT NULL,
	`rotation` real NOT NULL,
	`colour` text,
	`secondary_colour` text,
	`type` text NOT NULL,
	`payload` blob NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `note` (
	`id` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`content` text NOT NULL
);
