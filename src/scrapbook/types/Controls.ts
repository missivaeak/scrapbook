import { ToolType } from "./Tools";
import { Coordinates, Item } from "./Item";

export const actions = ['none', 'typing'] as const;
export type Action = typeof actions[number];

export const keybinds = ['Delete', 'Escape'] as const;
export type Keybind = typeof keybinds[number];

export type ControlState = {
  tool: ToolType;
  action: Action;
  altPressed: boolean;
  ctrlPressed: boolean;
  shiftPressed: boolean;
  lmbPressed: boolean;
  rmbPressed: boolean;
  selectedItems: Set<Item>;
  hoveredItems: Set<Item>;
  interactItems: Set<Item>;
}

export type ColourStateKey = keyof ColourState;

export type ColourState = {
  foreground: string;
  background: string;
  user: string;
}

export type StyleStateKey = keyof StyleState;

export type StyleState = {
  fillEnabled: boolean;
  bordersEnabled: boolean;
}

type KeyboardControlDispatch = [Keybind, ControlState, KeyboardEvent];
type WheelControlDispatch = ['Mwd' | 'Mwu', ControlState, WheelEvent]
type MouseControlDispatch = ['Lmb' | 'Rmb', ControlState, MouseEvent]

export type ControlDispatch = WheelControlDispatch | MouseControlDispatch | KeyboardControlDispatch;

export type ContextMenuDescriptor = {
  coordinates: Coordinates;
  items: Item[];
};
