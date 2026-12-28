// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
require("dotenv/config");
let node_http = require("node:http");
let node_path = require("node:path");
let drizzle_orm_libsql = require("drizzle-orm/libsql");
let drizzle_orm_libsql_migrator = require("drizzle-orm/libsql/migrator");
let drizzle_orm = require("drizzle-orm");
let drizzle_orm_sqlite_core = require("drizzle-orm/sqlite-core");
let node_fs_promises = require("node:fs/promises");
let jsonwebtoken = require("jsonwebtoken");
let ws = require("ws");
let _libsql_client = require("@libsql/client");
let uuid = require("uuid");
jsonwebtoken = __toESM(jsonwebtoken);
// src/server/constants.ts
var PORT = 8080;
var NO_BROADCAST_TYPES = ["query"];
var DB_FILE_NAME = "file:database.db";
// src/server/database/schema.ts
var schema_exports = /* @__PURE__ */ __exportAll({
	chatMessageTable: () => chatMessageTable,
	collisionRelations: () => collisionRelations,
	collisionTable: () => collisionTable,
	itemRelations: () => itemRelations,
	itemTable: () => itemTable,
	noteTable: () => noteTable
});
var itemTable = (0, drizzle_orm_sqlite_core.sqliteTable)("item", {
	id: (0, drizzle_orm_sqlite_core.text)().primaryKey(),
	coordinate_x: (0, drizzle_orm_sqlite_core.real)().notNull(),
	coordinate_y: (0, drizzle_orm_sqlite_core.real)().notNull(),
	rotation: (0, drizzle_orm_sqlite_core.real)().notNull(),
	colour: (0, drizzle_orm_sqlite_core.text)(),
	secondary_colour: (0, drizzle_orm_sqlite_core.text)(),
	type: (0, drizzle_orm_sqlite_core.text)().notNull().$type(),
	payload: (0, drizzle_orm_sqlite_core.blob)({ mode: "json" }).notNull().$type()
});
var itemRelations = (0, drizzle_orm.relations)(itemTable, ({ one }) => ({ collision: one(collisionTable) }));
var collisionTable = (0, drizzle_orm_sqlite_core.sqliteTable)("collision", {
	id: (0, drizzle_orm_sqlite_core.integer)().primaryKey({ autoIncrement: true }),
	item_id: (0, drizzle_orm_sqlite_core.text)().references(() => itemTable.id),
	shape: (0, drizzle_orm_sqlite_core.blob)({ mode: "json" }).notNull().$type(),
	offset_x: (0, drizzle_orm_sqlite_core.real)(),
	offset_y: (0, drizzle_orm_sqlite_core.real)(),
	rotation: (0, drizzle_orm_sqlite_core.real)()
});
var collisionRelations = (0, drizzle_orm.relations)(collisionTable, ({ one }) => ({ item: one(itemTable, {
	fields: [collisionTable.item_id],
	references: [itemTable.id]
}) }));
var noteTable = (0, drizzle_orm_sqlite_core.sqliteTable)("note", {
	id: (0, drizzle_orm_sqlite_core.text)().primaryKey(),
	label: (0, drizzle_orm_sqlite_core.text)().notNull(),
	content: (0, drizzle_orm_sqlite_core.text)().notNull()
});
var chatMessageTable = (0, drizzle_orm_sqlite_core.sqliteTable)("chat_message", {
	id: (0, drizzle_orm_sqlite_core.text)().primaryKey(),
	from: (0, drizzle_orm_sqlite_core.text)().notNull(),
	to: (0, drizzle_orm_sqlite_core.text)().notNull(),
	message: (0, drizzle_orm_sqlite_core.text)().notNull()
});
// src/server/makeOnRequest.ts
function makeOnRequest(pagePath, secret) {
	return async function onRequest(_request, response) {
		const page = await (0, node_fs_promises.readFile)(pagePath).catch(() => null);
		if (!page) {
			response.writeHead(500).end("Scrapbook page unavailable");
			return;
		}
		const token = jsonwebtoken.default.sign({
			access: "granted",
			id: crypto.randomUUID()
		}, secret);
		response.setHeader("Content-Type", "text/html");
		response.setHeader("Set-Cookie", [`access-token=${token}`]);
		response.end(page);
	};
}
// src/server/makeSocket.ts
function makeSocket(onInstruction, secret) {
	const wss = new ws.WebSocketServer({ noServer: true });
	const broadcast = (ws$1, message) => {
		wss.clients.forEach((client) => {
			if (client !== ws$1 && client.readyState === ws.WebSocket.OPEN) client.send(message, { binary: false });
		});
	};
	const makeOnMessage = (ws) => function onMessage(message) {
		try {
			const instruction = JSON.parse(message.toString());
			if (!NO_BROADCAST_TYPES.includes(instruction.type)) broadcast(ws, message);
			onInstruction(instruction, (returnInstructions) => {
				for (const returnInstruction of returnInstructions) ws.send(JSON.stringify(returnInstruction), { binary: false });
			});
		} catch (e) {
			if (e instanceof Error) ws.send(e.message, { binary: false });
			console.error(e);
		}
	};
	wss.on("connection", (ws, req) => {
		console.info(`Connection from ${req.socket.remoteAddress}`);
		if (!validate(ws.protocol, secret)) {
			console.info("Connection unauthorized, closing");
			return ws.close(3e3, "Invalid or missing token");
		}
		console.log("Connection authorized");
		ws.on("error", console.error);
		ws.on("close", () => console.info(`Connection closed from ${req.socket.remoteAddress}`));
		ws.on("message", makeOnMessage(ws));
	});
	function onUpgrade(request, socket, head) {
		wss.handleUpgrade(request, socket, head, (ws) => {
			wss.emit("connection", ws, request, head);
		});
	}
	const close = () => {
		wss.clients.forEach((socket) => {
			socket.close();
		});
		wss.close();
	};
	return {
		close,
		onUpgrade
	};
}
function validate(protocol, secret) {
	const token = protocol ?? "";
	try {
		jsonwebtoken.default.verify(token, secret);
		return true;
	} catch (e) {
		return false;
	}
}
// src/server/makeStore.ts
var OnInstructionError = class extends Error {};
function makeStore(db) {
	const itemAddHandler = async (instruction, returnInstructionsCallback) => {
		if (!instruction.item.persist) return;
		const item = instruction.item;
		const collision = item.collision;
		await db.insert(itemTable).values({
			id: item.id,
			type: item.type,
			payload: item.payload,
			coordinate_x: item.coordinates.x,
			coordinate_y: item.coordinates.y,
			rotation: item.rotation,
			colour: item.colour,
			secondary_colour: item.secondaryColour
		});
		if (collision) await db.insert(collisionTable).values({
			item_id: item.id,
			shape: collision.shape,
			...Boolean(collision.offset) && {
				offset_x: collision.offset.x,
				offset_y: collision.offset.y
			},
			...Boolean(collision.rotation) && { rotation: collision.rotation }
		});
	};
	const itemModifyHandler = async (instruction, returnInstructionsCallback) => {
		if (instruction.item.persist === false) {
			await db.delete(itemTable).where((0, drizzle_orm.eq)(itemTable.id, instruction.id));
			return;
		}
		const item = instruction.item;
		await db.update(itemTable).set({
			...Boolean(item.collision) && { collision: item.collision },
			...Boolean(item.colour) && { colour: item.colour },
			...Boolean(item.secondaryColour) && { secondary_colour: item.secondaryColour },
			...Boolean(item.type) && { type: item.type },
			...Boolean(item.payload) && { payload: item.payload },
			...Boolean(item.coordinates) && {
				coordinate_x: item.coordinates.x,
				coordinate_y: item.coordinates.y
			}
		}).where((0, drizzle_orm.eq)(itemTable.id, instruction.id));
	};
	const itemMoveHandler = async (instruction, returnInstructionsCallback) => {
		await db.update(itemTable).set({
			coordinate_x: instruction.coordinates.x,
			coordinate_y: instruction.coordinates.y
		}).where((0, drizzle_orm.eq)(itemTable.id, instruction.id));
	};
	const itemRemoveHandler = async (instruction, returnInstructionsCallback) => {
		await db.delete(itemTable).where((0, drizzle_orm.eq)(itemTable.id, instruction.id));
	};
	const chatMessageAddHandler = async (instruction, returnInstructionsCallback) => {
		await db.insert(chatMessageTable).values({
			id: instruction.chatMessage.id,
			from: instruction.chatMessage.from,
			to: instruction.chatMessage.to,
			message: instruction.chatMessage.message
		});
	};
	const noteAddHandler = async (instruction, returnInstructionsCallback) => {
		await db.insert(noteTable).values({
			id: instruction.note.id,
			label: instruction.note.label,
			content: instruction.note.content
		});
	};
	const noteModifyHandler = async (instruction, returnInstructionsCallback) => {
		await db.update(noteTable).set({
			...Boolean(instruction.note.label) && { label: instruction.note.label },
			...Boolean(instruction.note.content) && { content: instruction.note.content }
		}).where((0, drizzle_orm.eq)(noteTable.id, instruction.id));
	};
	const noteRemoveHandler = async (instruction, returnInstructionsCallback) => {
		await db.delete(noteTable).where((0, drizzle_orm.eq)(noteTable.id, instruction.id));
	};
	const queryHandler = async (instruction, returnInstructionsCallback) => {
		switch (instruction.query) {
			case "item": return await queryItems(returnInstructionsCallback);
			case "chat": return await queryChatMessages(returnInstructionsCallback);
			case "note": return await queryNotes(returnInstructionsCallback);
			default: throw new OnInstructionError(`Unknown query type: ${instruction.query}`);
		}
	};
	const queryItems = async (returnInstructionsCallback) => {
		const result = await db.query.itemTable.findMany({ with: { collision: true } });
		const instructions = [];
		for (const row of result) instructions.push({
			type: "item.add",
			item: {
				id: row.id,
				coordinates: {
					x: row.coordinate_x,
					y: row.coordinate_y
				},
				type: row.type,
				payload: row.payload,
				rotation: row.rotation,
				...Boolean(row.colour) && { colour: row.colour },
				...Boolean(row.secondary_colour) && { secondaryColour: row.secondary_colour },
				...Boolean(row.collision) && { collision: {
					shape: row.collision?.shape,
					...Boolean(row.collision?.offset_x && row.collision?.offset_y) && { offset: {
						x: row.collision?.offset_x,
						y: row.collision?.offset_y
					} },
					...Boolean(row.collision?.rotation) && { rotation: row.collision?.rotation }
				} }
			}
		});
		returnInstructionsCallback(instructions);
	};
	const queryChatMessages = async (returnInstructionsCallback) => {
		const result = await db.select().from(chatMessageTable);
		const instructions = [];
		for (const row of result) instructions.push({
			type: "chat.add",
			chatMessage: {
				id: row.id,
				from: row.from,
				to: row.to,
				message: row.message
			}
		});
		returnInstructionsCallback(instructions);
	};
	const queryNotes = async (returnInstructionsCallback) => {
		const result = await db.select().from(noteTable);
		const instructions = [];
		for (const row of result) instructions.push({
			type: "note.add",
			note: {
				id: row.id,
				label: row.label,
				content: row.content
			}
		});
		returnInstructionsCallback(instructions);
	};
	return async function onInstruction(instruction, returnInstructionsCallback) {
		try {
			switch (instruction.type) {
				case "item.add": return await itemAddHandler(instruction, returnInstructionsCallback);
				case "item.modify": return await itemModifyHandler(instruction, returnInstructionsCallback);
				case "item.move": return await itemMoveHandler(instruction, returnInstructionsCallback);
				case "item.remove": return await itemRemoveHandler(instruction, returnInstructionsCallback);
				case "chat.add": return await chatMessageAddHandler(instruction, returnInstructionsCallback);
				case "note.add": return await noteAddHandler(instruction, returnInstructionsCallback);
				case "note.modify": return await noteModifyHandler(instruction, returnInstructionsCallback);
				case "note.remove": return await noteRemoveHandler(instruction, returnInstructionsCallback);
				case "query": return await queryHandler(instruction, returnInstructionsCallback);
				default: throw new OnInstructionError(`No handler for instruction`);
			}
		} catch (error) {
			const errorMessage = getErrorMessage(error);
			if (error instanceof Error) returnInstructionsCallback([makeErrorInstruction(`Error when handling instruction ${JSON.stringify(instruction)}: ${errorMessage}`)]);
		}
	};
}
function getErrorMessage(error) {
	if (error?.cause instanceof _libsql_client.LibsqlError) return error.cause.toString();
	if (error instanceof Error) return error.toString();
	return "Unknown error";
}
function makeErrorInstruction(error) {
	return {
		type: "chat.add",
		chatMessage: {
			id: (0, uuid.v4)(),
			from: "error",
			to: "",
			message: error
		}
	};
}
// src/server/index.ts
var db = (0, drizzle_orm_libsql.drizzle)(DB_FILE_NAME, { schema: schema_exports });
async function start() {
	await (0, drizzle_orm_libsql_migrator.migrate)(db, { migrationsFolder: (0, node_path.join)(__dirname, "..", "drizzle") });
	const onInstruction = makeStore(db);
	console.log(`Starting server`);
	const server = (0, node_http.createServer)();
	const secret = crypto.randomUUID();
	console.info(`Starting WebSocket`);
	const { onUpgrade, close: closeSocket } = makeSocket(onInstruction, secret);
	server.on("upgrade", onUpgrade);
	server.on("request", makeOnRequest((0, node_path.join)(__dirname, "index.html"), secret));
	process.on("exit", (_code) => {
		closeSocket();
		server.close();
		server.closeAllConnections();
	});
	console.log(`Listening on port ${PORT}`);
	server.listen(PORT);
}
start().catch((error) => {
	console.error("Server startup failed", error);
	process.exit(1);
});
