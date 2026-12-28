import { LibsqlError } from "@libsql/client";
import { eq } from "drizzle-orm";
import type { LibSQLDatabase } from "drizzle-orm/libsql";
import { v4 } from "uuid";
import type { Instruction, InstructionType } from "../types/Instruction";
import type * as schema from "./database/schema";
import {
  chatMessageTable,
  collisionTable,
  itemTable,
  noteTable,
} from "./database/schema";

class OnInstructionError extends Error {}
type InstructionStoreHandler<T extends InstructionType = InstructionType> = (
  instruction: Instruction<T>,
  returnInstructionsCallback: (instructions: Instruction[]) => void,
) => Promise<void>;

export default function makeStore(db: LibSQLDatabase<typeof schema>) {
  const itemAddHandler: InstructionStoreHandler<"item.add"> = async (
    instruction,
    returnInstructionsCallback,
  ) => {
    if (!instruction.item.persist) {
      return;
    }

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
      secondary_colour: item.secondaryColour,
    });

    if (collision) {
      await db.insert(collisionTable).values({
        item_id: item.id,
        shape: collision.shape,
        ...(Boolean(collision.offset) && {
          offset_x: collision.offset.x,
          offset_y: collision.offset.y,
        }),
        ...(Boolean(collision.rotation) && { rotation: collision.rotation }),
      });
    }
  };

  const itemModifyHandler: InstructionStoreHandler<"item.modify"> = async (
    instruction,
    returnInstructionsCallback,
  ) => {
    if (instruction.item.persist === false) {
      await db.delete(itemTable).where(eq(itemTable.id, instruction.id));
      return;
    }

    const item = instruction.item;

    await db
      .update(itemTable)
      .set({
        ...(Boolean(item.collision) && { collision: item.collision }),
        ...(Boolean(item.colour) && { colour: item.colour }),
        ...(Boolean(item.secondaryColour) && {
          secondary_colour: item.secondaryColour,
        }),
        ...(Boolean(item.type) && { type: item.type }),
        ...(Boolean(item.payload) && { payload: item.payload }),
        ...(Boolean(item.coordinates) && {
          coordinate_x: item.coordinates!.x,
          coordinate_y: item.coordinates!.y,
        }),
      })
      .where(eq(itemTable.id, instruction.id));
  };

  const itemMoveHandler: InstructionStoreHandler<"item.move"> = async (
    instruction,
    returnInstructionsCallback,
  ) => {
    await db
      .update(itemTable)
      .set({
        coordinate_x: instruction.coordinates.x,
        coordinate_y: instruction.coordinates.y,
      })
      .where(eq(itemTable.id, instruction.id));
  };

  const itemRemoveHandler: InstructionStoreHandler<"item.remove"> = async (
    instruction,
    returnInstructionsCallback,
  ) => {
    await db.delete(itemTable).where(eq(itemTable.id, instruction.id));
  };

  const chatMessageAddHandler: InstructionStoreHandler<"chat.add"> = async (
    instruction,
    returnInstructionsCallback,
  ) => {
    await db.insert(chatMessageTable).values({
      id: instruction.chatMessage.id,
      from: instruction.chatMessage.from,
      to: instruction.chatMessage.to,
      message: instruction.chatMessage.message,
    });
  };

  const noteAddHandler: InstructionStoreHandler<"note.add"> = async (
    instruction,
    returnInstructionsCallback,
  ) => {
    await db.insert(noteTable).values({
      id: instruction.note.id,
      label: instruction.note.label,
      content: instruction.note.content,
    });
  };

  const noteModifyHandler: InstructionStoreHandler<"note.modify"> = async (
    instruction,
    returnInstructionsCallback,
  ) => {
    await db
      .update(noteTable)
      .set({
        ...(Boolean(instruction.note.label) && {
          label: instruction.note.label,
        }),
        ...(Boolean(instruction.note.content) && {
          content: instruction.note.content,
        }),
      })
      .where(eq(noteTable.id, instruction.id));
  };

  const noteRemoveHandler: InstructionStoreHandler<"note.remove"> = async (
    instruction,
    returnInstructionsCallback,
  ) => {
    await db.delete(noteTable).where(eq(noteTable.id, instruction.id));
  };

  const queryHandler: InstructionStoreHandler<"query"> = async (
    instruction,
    returnInstructionsCallback,
  ) => {
    switch (instruction.query) {
      case "item":
        return await queryItems(returnInstructionsCallback);
      case "chat":
        return await queryChatMessages(returnInstructionsCallback);
      case "note":
        return await queryNotes(returnInstructionsCallback);
      default:
        throw new OnInstructionError(
          `Unknown query type: ${instruction.query}`,
        );
    }
  };

  const queryItems = async (
    returnInstructionsCallback: (instructions: Instruction[]) => void,
  ) => {
    const result = await db.query.itemTable.findMany({
      with: { collision: true },
    });
    const instructions: Instruction[] = [];

    for (const row of result) {
      instructions.push({
        type: "item.add",
        // @ts-expect-error
        item: {
          id: row.id,
          coordinates: {
            x: row.coordinate_x,
            y: row.coordinate_y,
          },
          type: row.type,
          payload: row.payload,
          rotation: row.rotation,
          ...(Boolean(row.colour) && { colour: row.colour }),
          ...(Boolean(row.secondary_colour) && {
            secondaryColour: row.secondary_colour,
          }),
          ...(Boolean(row.collision) && {
            collision: {
              shape: row.collision?.shape,
              ...(Boolean(
                row.collision?.offset_x && row.collision?.offset_y,
              ) && {
                offset: {
                  x: row.collision?.offset_x,
                  y: row.collision?.offset_y,
                },
              }),
              ...(Boolean(row.collision?.rotation) && {
                rotation: row.collision?.rotation,
              }),
            },
          }),
        },
      });
    }

    returnInstructionsCallback(instructions);
  };

  const queryChatMessages = async (
    returnInstructionsCallback: (instructions: Instruction[]) => void,
  ) => {
    const result = await db.select().from(chatMessageTable);
    const instructions: Instruction[] = [];

    for (const row of result) {
      instructions.push({
        type: "chat.add",
        chatMessage: {
          id: row.id,
          from: row.from,
          to: row.to,
          message: row.message,
        },
      });
    }

    returnInstructionsCallback(instructions);
  };

  const queryNotes = async (
    returnInstructionsCallback: (instructions: Instruction[]) => void,
  ) => {
    const result = await db.select().from(noteTable);
    const instructions: Instruction[] = [];

    for (const row of result) {
      instructions.push({
        type: "note.add",
        note: {
          id: row.id,
          label: row.label,
          content: row.content,
        },
      });
    }

    returnInstructionsCallback(instructions);
  };

  return async function onInstruction(
    instruction: Instruction,
    returnInstructionsCallback: (instructions: Instruction[]) => void,
  ) {
    try {
      switch (instruction.type) {
        case "item.add":
          return await itemAddHandler(instruction, returnInstructionsCallback);
        case "item.modify":
          return await itemModifyHandler(
            instruction,
            returnInstructionsCallback,
          );
        case "item.move":
          return await itemMoveHandler(instruction, returnInstructionsCallback);
        case "item.remove":
          return await itemRemoveHandler(
            instruction,
            returnInstructionsCallback,
          );
        case "chat.add":
          return await chatMessageAddHandler(
            instruction,
            returnInstructionsCallback,
          );
        case "note.add":
          return await noteAddHandler(instruction, returnInstructionsCallback);
        case "note.modify":
          return await noteModifyHandler(
            instruction,
            returnInstructionsCallback,
          );
        case "note.remove":
          return await noteRemoveHandler(
            instruction,
            returnInstructionsCallback,
          );
        case "query":
          return await queryHandler(instruction, returnInstructionsCallback);
        default:
          throw new OnInstructionError(`No handler for instruction`);
      }
    } catch (error) {
      const errorMessage = getErrorMessage(error);

      if (error instanceof Error) {
        const message = `Error when handling instruction ${JSON.stringify(instruction)}: ${errorMessage}`;
        returnInstructionsCallback([makeErrorInstruction(message)]);
      }
    }
  };
}

function getErrorMessage(error: any) {
  if (error?.cause instanceof LibsqlError) {
    return error.cause.toString();
  }

  if (error instanceof Error) {
    return error.toString();
  }

  return "Unknown error";
}

function makeErrorInstruction(error: string): Instruction {
  return {
    type: "chat.add",
    chatMessage: {
      id: v4(),
      from: "error",
      to: "",
      message: error,
    },
  };
}
