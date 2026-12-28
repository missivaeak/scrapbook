import { Bus } from "../types/Bus"
import { createDashedRectangle, getItemBoundingBox, getRandomNiceColour, isKeybound, parseStringBoolean, pointInItem, preventDefault } from "../utils";
import { TOOL_DEFAULT } from "../constants";
import { ColourState, ColourStateKey, ControlState, StyleState, StyleStateKey } from "../types/Controls";
import { isToolType, ToolType, toolTypes } from "../types/Tools";
import useZoom from "./controlHooks/useZoom";
import useDrawCircle from "./controlHooks/useDrawCircle";
import useDrawRectangle from "./controlHooks/useDrawRectangle";
import usePan from "./controlHooks/usePan";
import useSelect from "./controlHooks/useSelect";
import useOpenContextMenu from "./controlHooks/useOpenContextMenu";
import { Item } from "../types/Item";
import { v4 } from "uuid";
import useClearSelection from "./controlHooks/useClearSelection";
import useMoveItems from "./controlHooks/useMoveItems";
import useRemoveItems from "./controlHooks/useRemoveItems";

export default function makeControls(bus: Bus) {
  const storedTool = localStorage.getItem('currentTool') ?? '';
  const storedForegroundColour = localStorage.getItem('foregroundColour');
  const storedBackgroundColour = localStorage.getItem('backgroundColour');
  const storedUserColour = localStorage.getItem('userColour');
  const storedFillEnabled = parseStringBoolean(localStorage.getItem('fillEnabledStyle'));
  const storedBordersEnabled = parseStringBoolean(localStorage.getItem('bordersEnabledStyle'));
  const controlState: ControlState = {
    tool: isToolType(storedTool) ? storedTool : TOOL_DEFAULT,
    action: 'none',
    altPressed: false,
    ctrlPressed: false,
    shiftPressed: false,
    rmbPressed: false,
    lmbPressed: false,
    selectedItems: new Set(),
    hoveredItems: new Set(),
    interactItems: new Set(),
  };
  const colourState: ColourState = {
    background: storedBackgroundColour ?? '#ffffff',
    foreground: storedForegroundColour ?? '#000000',
    user: storedUserColour ?? getRandomNiceColour()
  }
  const styleState: StyleState = {
    fillEnabled: storedFillEnabled ?? true,
    bordersEnabled: storedBordersEnabled ?? true
  }
  const itemSelection = new Map<string, [string, string, string, string]>();

  const onKeyDown = function (event: KeyboardEvent) {
    switch (event.key) {
      case 'Shift':
        event.preventDefault();
        controlState.shiftPressed = true;
        break;
      case 'Ctrl':
        event.preventDefault();
        controlState.ctrlPressed = true;
        break;
      case 'Alt':
        event.preventDefault();
        controlState.altPressed = true;
        break;
      default:
        if (!isKeybound(event.key)) break;

        event.preventDefault();
        bus.emit('controlDispatch', event.key, controlState, event);
        break;
    }

    updateCursor();
  };

  const onKeyUp = function (event: KeyboardEvent) {
    switch (event.key) {
      case 'Shift':
        event.preventDefault();
        controlState.shiftPressed = false;
        break;
      case 'Ctrl':
        event.preventDefault();
        controlState.ctrlPressed = false;
        break;
      case 'Alt':
        event.preventDefault();
        controlState.altPressed = false;
        break;
    }

    updateCursor();
  };

  const onKeyPress = function (event: KeyboardEvent) {
    event.preventDefault();
  };

  const onMouseDown = function (event: MouseEvent) {
    switch (event.button) {
      case 0:
        event.preventDefault();
        controlState.lmbPressed = true;
        bus.emit('controlDispatch', 'Lmb', controlState, event);
        break;
      case 2:
        event.preventDefault();
        controlState.rmbPressed = true;
        bus.emit('controlDispatch', 'Rmb', controlState, event);
        break;
    }

    updateCursor();
  };

  const onMouseUp = function (event: MouseEvent) {
    switch (event.button) {
      case 0:
        event.preventDefault();
        controlState.lmbPressed = false;
        break;
      case 2:
        event.preventDefault();
        controlState.rmbPressed = false;
        break;
    }

    updateCursor();
  };

  const onWheel = function (event: WheelEvent) {
    if (event.deltaY > 0) {
      bus.emit('controlDispatch', 'Mwu', structuredClone(controlState), event);
    }

    if (event.deltaY < 0) {
      bus.emit('controlDispatch', 'Mwd', structuredClone(controlState), event);
    }
  };

  const updateCursor = function () {
    bus.emit('withCanvas', (canvas) => {
      if (controlState.altPressed && controlState.lmbPressed) {
        return canvas.style.cursor = 'grabbing';
      }

      if (controlState.altPressed) {
        return canvas.style.cursor = 'grab';
      }

      if (controlState.tool === 'select' && controlState.interactItems.size > 0) {
        return canvas.style.cursor = 'move';
      }

      canvas.style.cursor = 'unset';
    });
  };

  const updateHoveredItems = function (event: MouseEvent) {
    controlState.hoveredItems = new Set<Item>();

    bus.emit('withMouseToWorld', { x: event.offsetX, y: event.offsetY }, (coordinates) => {
      bus.emit('withWorldItems', (item) => {
        if (!pointInItem(coordinates, item)) return;

        controlState.hoveredItems.add(item);
      });
    });
  };

  const updateInteractItems = function () {
    const { hoveredItems, selectedItems } = controlState;
    controlState.interactItems = new Set();

    if (selectedItems.size > 0 && selectedItems.intersection(hoveredItems).size > 0) {
      controlState.interactItems = selectedItems;
    }

    if (selectedItems.size === 0) {
      controlState.interactItems = hoveredItems;
    }
  }

  const onTool = function (tool: ToolType) {
    controlState.tool = tool;
    localStorage.setItem('currentTool', tool);
    updateCursor();
  };

  const onWithTool = function (callback: (tool: ToolType) => void) {
    callback(controlState.tool);
  };

  const onWithControlState = function (callback: (controlState: ControlState) => void) {
    callback(controlState);
  };

  const onSelect = function (newItems: Set<Item>) {
    const oldItems = controlState.selectedItems;
    const addedItems = newItems.difference(oldItems);
    const removedItems = oldItems.difference(newItems);

    controlState.selectedItems = newItems;

    for (const item of addedItems) {
      const boundingBox = getItemBoundingBox(item);

      if (!boundingBox) continue;

      const lineIds: [string, string, string, string] = [v4(), v4(), v4(), v4()];
      const lines = createDashedRectangle(boundingBox, lineIds);

      itemSelection.set(item.id, lineIds);

      for (const line of lines) {
        bus.emit('instruction', {
          type: 'item.add',
          item: line
        });
      }
    }

    for (const item of removedItems) {
      const lineIds = itemSelection.get(item.id);

      itemSelection.delete(item.id);

      for (const id of lineIds ?? []) {
        bus.emit('instruction', {
          type: 'item.remove',
          id
        })
      }
    }
  }

  const onMouseMove = function (event: MouseEvent) {
    updateHoveredItems(event);
    updateInteractItems();
    updateCursor();
  }

  const onEraseItem = function (itemId: string) {
    const lineIds = itemSelection.get(itemId);

    itemSelection.delete(itemId);

    for (const id of lineIds ?? []) {
      bus.emit('instruction', {
        type: 'item.remove',
        id
      })
    }
  }

  const onModifyItem = function (item: Item, modification: Partial<Omit<Item, 'id'>>) {
    if (!modification.payload && !modification.coordinates) return;

    const lineIds = itemSelection.get(item.id);

    if (!lineIds) return;

    const boundingBox = getItemBoundingBox(item);

    if (!boundingBox) return;

    const lines = createDashedRectangle(boundingBox, lineIds);

    for (const line of lines) {
      bus.emit('instruction', {
        type: 'item.modify',
        id: line.id,
        item: line
      })
    }
  }

  const onColour = function (key: ColourStateKey, colour: string) {
    colourState[key] = colour;

    localStorage.setItem(`${key}Colour`, colour);
  }

  const onWithColour = function (callback: (colour: { foreground: string, background: string }) => void) {
    callback(colourState)
  };

  const onStyle = function (key: StyleStateKey, style: boolean) {
    styleState[key] = style;

    localStorage.setItem(`${key}Style`, JSON.stringify(style));
  }

  const onWithStyle = function (callback: (style: StyleState) => void) {
    callback(styleState);
  };

  const affordances = [
    usePan(bus),
    useZoom(bus),
    useDrawCircle(bus),
    useDrawRectangle(bus),
    useSelect(bus),
    useOpenContextMenu(bus),
    useClearSelection(bus),
    useMoveItems(bus),
    useRemoveItems(bus)
  ];

  const kill = function () {
    bus.emit('withCanvas', (canvas) => {
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('contextmenu', preventDefault);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('mousemove', onMouseMove);
    });

    affordances.forEach(affordance => affordance.kill());

    window.removeEventListener('mouseup', onMouseUp)
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('keypress', onKeyPress);
    bus.off('tool', onTool);
    bus.off('withTool', onWithTool);
    bus.off('withControlState', onWithControlState);
    bus.off('select', onSelect);
    bus.off('eraseItem', onEraseItem);
    bus.off('modifyItem', onModifyItem);
    bus.off('colour', onColour);
    bus.off('withColour', onWithColour);
    bus.off('style', onStyle);
    bus.off('withStyle', onWithStyle);
  };

  bus.emit('withCanvas', (canvas) => {
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('contextmenu', preventDefault)
    canvas.addEventListener('wheel', onWheel, { passive: true })
    canvas.addEventListener('mousemove', onMouseMove);
  });

  window.addEventListener('mouseup', onMouseUp)
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('keypress', onKeyPress);
  bus.on('tool', onTool);
  bus.on('withTool', onWithTool);
  bus.on('withControlState', onWithControlState);
  bus.on('select', onSelect);
  bus.on('eraseItem', onEraseItem);
  bus.on('modifyItem', onModifyItem);
  bus.on('colour', onColour);
  bus.on('withColour', onWithColour);
  bus.on('style', onStyle);
  bus.on('withStyle', onWithStyle);

  return {
    kill
  };
}
