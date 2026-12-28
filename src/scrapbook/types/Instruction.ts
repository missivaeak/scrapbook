import { ChatMessage } from "./ChatMessage";
import { Coordinates, Item } from "./Item";
import { Note } from "./Note";

export const instructionTypes = [
  "item.add",
  "item.move",
  "item.remove",
  "item.modify",
  "note.add",
  "note.modify",
  "note.remove",
  "chat.add",
  "query"
] as const;
export type InstructionDirection = ["incoming", "outgoing"][number];
export type InstructionType = typeof instructionTypes[number];

type InstructionMap = {
  "item.add": ItemAddInstruction & { type: 'item.add' };
  "item.move": ItemMoveInstruction & { type: 'item.move' };
  "item.remove": ItemRemoveInstruction & { type: 'item.remove' };
  "item.modify": ItemModifyInstruction & { type: 'item.modify' };
  "note.add": NoteAddInstruction & { type: 'note.add' };
  "note.modify": NoteModifyInstruction & { type: 'note.modify' };
  "note.remove": NoteRemoveInstruction & { type: 'note.remove' };
  "chat.add": ChatAddInstruction & { type: 'chat.add' };
  "query": QueryInstruction & { type: 'query' };
}

export type Instruction<T extends InstructionType = InstructionType> = InstructionMap[T];

export type ItemAddInstruction<T extends Item = Item> = {
  type: 'item.add';
  item: T;
};

export type ItemMoveInstruction = {
  type: 'item.move';
  id: string;
  coordinates: Coordinates;
};

export type ItemRemoveInstruction = {
  type: 'item.remove';
  id: string;
};

export type ItemModifyInstruction<T extends Item = Item> = {
  type: 'item.modify';
  id: string;
  item: Partial<Omit<T, 'id'>>;
};

export type NoteAddInstruction = {
  type: 'note.add';
  note: Note;
}

export type NoteModifyInstruction = {
  type: 'note.modify';
  id: string;
  note: Partial<Omit<Note, 'id'>>;
}

export type NoteRemoveInstruction = {
  type: 'note.remove';
  id: string;
}

export type ChatAddInstruction = {
  type: 'chat.add';
  chatMessage: ChatMessage;
}

export type QueryInstruction = {
  type: 'query';
  query: 'chat' | 'item' | 'note';
}