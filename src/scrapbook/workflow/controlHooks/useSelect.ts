import { Bus } from "@/scrapbook/types/Bus";
import { ControlDispatch } from "@/scrapbook/types/Controls";
import { Coordinates, Item } from "@/scrapbook/types/Item";
import { BoundingBox, createDashedRectangle, getRandomNiceColour, pointInItem, preventDefault, rectangleInItem } from "@/scrapbook/utils";
import { v4 } from "uuid";

export default function useSelect(bus: Bus) {
  const getItemsInSelection = function (selection: BoundingBox) {
    const items = new Set<Item>();

    bus.emit('withWorldItems', (item) => {
      if (rectangleInItem(selection, item)) {
        items.add(item);
      }
    });

    return items;
  }

  const getItemsAtPoint = function (coordinates: Coordinates) {
    const items = new Set<Item>();
    bus.emit('withWorldItems', (item) => {
      if (!pointInItem(coordinates, item)) return;

      items.add(item);
    });

    return items;
  }

  const lineIds: [string, string, string, string] = [v4(), v4(), v4(), v4()]

  const makeOnMouseMove = function (startCoordinates: Coordinates, id: string) {
    const selection = {
      left: startCoordinates.x,
      top: startCoordinates.y,
      right: startCoordinates.x,
      bottom: startCoordinates.y
    };

    const lines = createDashedRectangle(selection, lineIds);

    for (const line of lines) {
      bus.emit('instruction', {
        type: 'item.add',
        item: line
      });
    }

    bus.emit('select', getItemsInSelection(selection));

    return function onMouseMove(event: MouseEvent) {
      bus.emit('withMouseToWorld', { x: event.offsetX, y: event.offsetY }, (endCoordinates) => {
        const selection = {
          left: Math.min(startCoordinates.x, endCoordinates.x),
          top: Math.min(startCoordinates.y, endCoordinates.y),
          right: Math.max(startCoordinates.x, endCoordinates.x),
          bottom: Math.max(startCoordinates.y, endCoordinates.y)
        }
        const lines = createDashedRectangle(selection, lineIds);

        for (const line of lines) {
          bus.emit('instruction', {
            type: 'item.modify',
            id: line.id,
            item: line
          });
        }

        bus.emit('select', getItemsInSelection(selection));
      });
    }
  };

  const onControlDispatch: (...args: ControlDispatch) => void = function (key, controlState, event) {
    if (!(key === 'Lmb' && controlState.tool === 'select' && !controlState.altPressed)) {
      return;
    }

    if (controlState.selectedItems.size === 0 && controlState.hoveredItems.size > 0) {
      const lastItem = [...controlState.hoveredItems][controlState.hoveredItems.size - 1];
      return bus.emit('select', new Set([lastItem]));
    }

    if (controlState.interactItems.size > 0) return;

    bus.emit('withMouseToWorld', { x: event.offsetX, y: event.offsetY }, (coordinates) => {
      const itemId = v4();
      const onMouseMove = makeOnMouseMove(coordinates, itemId);

      const onMouseUp = function (event: MouseEvent) {
        event.preventDefault()

        for (const id of lineIds) {
          bus.emit('instruction', {
            type: 'item.remove',
            id
          })
        }

        bus.emit('withCanvas', (canvas) => {
          canvas.removeEventListener('mousemove', onMouseMove);
        })
        window.removeEventListener('mouseup', onMouseUp);
      }

      bus.emit('withCanvas', (canvas) => {
        canvas.addEventListener('mousemove', onMouseMove);
      });
      window.addEventListener('mouseup', onMouseUp);
    })
  }

  bus.on('controlDispatch', onControlDispatch);

  const kill = function () {
    bus.off('controlDispatch', onControlDispatch);
  };

  return { kill };
}
