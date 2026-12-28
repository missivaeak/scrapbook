import { EventEmitter } from "stream";
import { Instruction, InstructionDirection } from "./Instruction";
import { Coordinates, Item } from "./Item";
import { ZoomOptions } from "../workflow/makeView";
import { ConnectionStatus } from "../components/ConnectionStatusHUD";
import { ToolType } from "./Tools";
import { ControlDispatch, ControlState, ContextMenuDescriptor, ColourStateKey, StyleState, StyleStateKey } from "./Controls";

export type EventMap = {
  instruction: [Instruction, InstructionDirection] | [Instruction];
  drawItem: [Item];
  eraseItem: [string];
  modifyItem: [Item, Partial<Omit<Item, 'id'>>];

  withMouseToWorld: [Coordinates, (worldCoordinates: Coordinates) => void];
  withMouseToView: [Coordinates, (viewCoordinates: Coordinates) => void];

  withWorldItem: [string, (item: Item) => void];
  withWorldItems: [(item: Item) => void];
  withGridItems: [(gridItem: Item<'line'>) => void];
  withCanvas: [(canvas: HTMLCanvasElement) => void];
  withContext: [(context: CanvasRenderingContext2D) => void];
  withTransform: [(transform: DOMMatrix) => void];
  withZoom: [(zoomAmount: number) => void];

  zoom: [ZoomOptions];
  pan: [Coordinates];

  connectionStatusUpdate: [Partial<ConnectionStatus>];
  tool: [ToolType];
  withTool: [(tool: ToolType) => void];

  colour: [ColourStateKey, string];
  withColour: [(colour: { foreground: string, background: string }) => void];

  style: [StyleStateKey, boolean];
  withStyle: [(style: StyleState) => void];

  select: [Set<Item>];
  withControlState: [(controlState: ControlState) => void];
  controlDispatch: ControlDispatch;
  contextMenu: [ContextMenuDescriptor] | [null];
}

export type Bus = EventEmitter<EventMap>
