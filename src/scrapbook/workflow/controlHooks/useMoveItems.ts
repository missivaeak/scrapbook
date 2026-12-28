import { PIXELS_PER_UNIT } from "@/scrapbook/constants";
import { Bus } from "@/scrapbook/types/Bus";
import { ControlDispatch, ControlState } from "@/scrapbook/types/Controls";
import { Coordinates, Item } from "@/scrapbook/types/Item";

export default function useMoveItems(bus: Bus) {
  const makeOnMouseMove = function (moveItems: Set<Item>) {
    return function onMouseMove(event: MouseEvent) {
      bus.emit('withZoom', (zoomAmount) => {
        const scaling = (zoomAmount / 100) * PIXELS_PER_UNIT;
        const movement = {
          x: event.movementX / scaling,
          y: event.movementY / scaling
        };

        bus.emit('withControlState', (controlState) => {
          moveItems.forEach((item) => {
            bus.emit('instruction', {
              type: 'item.modify',
              id: item.id,
              item: {
                coordinates: {
                  x: item.coordinates.x + movement.x,
                  y: item.coordinates.y + movement.y
                }
              }
            })
          });
        });
      });
    };
  }

  const onControlDispatch: (...args: ControlDispatch) => void = function (key, controlState, event) {
    if (!(key === 'Lmb' && controlState.tool === 'select' && !controlState.altPressed && controlState.interactItems.size > 0)) {
      return;
    }

    const onMouseMove = makeOnMouseMove(controlState.interactItems);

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
  }

  bus.on('controlDispatch', onControlDispatch);

  const kill = function () {
    bus.off('controlDispatch', onControlDispatch);
  };

  return { kill };
}
