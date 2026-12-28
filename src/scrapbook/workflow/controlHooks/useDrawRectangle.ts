import { Bus } from "@/scrapbook/types/Bus";
import { ControlDispatch } from "@/scrapbook/types/Controls";
import { Coordinates } from "@/scrapbook/types/Item";
import { v4 } from "uuid";

export default function useDrawRectangle(bus: Bus) {
  const makeOnMouseMove = function (startCoordinates: Coordinates, id: string) {
    bus.emit('withColour', (colour) => {
      bus.emit('withStyle', (style) => {
        bus.emit('instruction', {
          type: 'item.add',
          item: {
            id,
            persist: true,
            coordinates: startCoordinates,
            rotation: 0,
            type: 'rectangle',
            payload: {
              width: 0,
              height: 0
            },
            ...(style.fillEnabled && { colour: colour.foreground }),
            ...(style.bordersEnabled && { secondaryColour: colour.background }),
          }
        });
      });
    });


    return function onMouseMove(event: MouseEvent) {
      bus.emit('withMouseToWorld', { x: event.offsetX, y: event.offsetY }, (endCoordinates) => {
        const xDiff = startCoordinates.x - endCoordinates.x
        const yDiff = startCoordinates.y - endCoordinates.y;

        bus.emit('instruction', {
          type: 'item.modify',
          id,
          item: {
            coordinates: {
              x: startCoordinates.x - (xDiff / 2),
              y: startCoordinates.y - (yDiff / 2),
            },
            payload: {
              width: Math.abs(xDiff),
              height: Math.abs(yDiff),
            }
          }
        });
      });
    }
  };

  const onControlDispatch: (...args: ControlDispatch) => void = function (key, controlState, event) {
    if (!(key === 'Lmb' && controlState.tool === 'drawRectangle' && !controlState.altPressed)) {
      return;
    }

    bus.emit('withMouseToWorld', { x: event.offsetX, y: event.offsetY }, (coordinates) => {
      const itemId = v4();
      const onMouseMove = makeOnMouseMove(coordinates, itemId);

      const onMouseUp = function (event: MouseEvent) {
        event.preventDefault()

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
