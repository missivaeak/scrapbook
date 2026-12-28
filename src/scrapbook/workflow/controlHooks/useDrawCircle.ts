import { Bus } from "@/scrapbook/types/Bus";
import { ControlDispatch } from "@/scrapbook/types/Controls";
import { Coordinates, Item } from "@/scrapbook/types/Item";
import { getRandomNiceColour } from "@/scrapbook/utils";
import { v4 } from "uuid";

export default function useDrawCircle(bus: Bus) {
  const makeOnMouseMove = function (startCoordinates: Coordinates) {
    const id = v4();

    bus.emit('withColour', (colour) => {
      bus.emit('withStyle', (style) => {
        bus.emit('instruction', {
          type: 'item.add',
          item: {
            id,
            persist: true,
            coordinates: startCoordinates,
            rotation: 0,
            type: 'circle',
            payload: {
              minorRadius: 0,
              majorRadius: 0
            },
            ...(style.fillEnabled && { colour: colour.foreground }),
            ...(style.bordersEnabled && { secondaryColour: colour.background })
          }
        });
      });
    });


    return function onMouseMove(event: MouseEvent) {
      bus.emit('withMouseToWorld', { x: event.offsetX, y: event.offsetY }, (endCoordinates) => {
        const xDiffHalf = (startCoordinates.x - endCoordinates.x) / 2;
        const yDiffHalf = (startCoordinates.y - endCoordinates.y) / 2;

        bus.emit('instruction', {
          type: 'item.modify',
          id,
          item: {
            coordinates: {
              x: startCoordinates.x - xDiffHalf,
              y: startCoordinates.y - yDiffHalf,
            },
            payload: {
              majorRadius: Math.abs(xDiffHalf),
              minorRadius: Math.abs(yDiffHalf)
            }
          }
        });
      });
    }
  };

  const onControlDispatch: (...args: ControlDispatch) => void = function (key, controlState, event) {
    if (!(key === 'Lmb' && controlState.tool === 'drawCircle' && !controlState.altPressed)) {
      return;
    }

    bus.emit('withMouseToWorld', { x: event.offsetX, y: event.offsetY }, (startCoordinates) => {
      bus.emit('withCanvas', (canvas) => {
        const onMouseMove = makeOnMouseMove(startCoordinates);

        const onMouseUp = function (event: MouseEvent) {
          event.preventDefault()

          canvas.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
        }

        canvas.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
      })
    })
  }

  bus.on('controlDispatch', onControlDispatch);

  const kill = function () {
    bus.off('controlDispatch', onControlDispatch);
  };

  return { kill };
}
