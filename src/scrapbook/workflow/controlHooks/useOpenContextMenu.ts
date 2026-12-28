import { Bus } from "@/scrapbook/types/Bus";
import { ControlDispatch } from "@/scrapbook/types/Controls";
import { Coordinates, Item } from "@/scrapbook/types/Item";
import { pointInItem } from "@/scrapbook/utils";

export default function useOpenContextMenu(bus: Bus) {
  const getItemsAtPoint = function (coordinates: Coordinates) {
    const items = new Set<Item>();
    bus.emit('withMouseToWorld', coordinates, (worldCoordinates) => {
      bus.emit('withWorldItems', (item) => {
        if (pointInItem(worldCoordinates, item)) {
          items.add(item);
        }
      });
    })

    return items;
  }

  const onElseWhereClick = function (event: Event) {
    event.preventDefault();
    bus.emit('contextMenu', null);
    window.removeEventListener('click', onElseWhereClick);
    window.removeEventListener('wheel', onElseWhereClick);
    window.removeEventListener('keydown', onElseWhereClick);
  }

  const onControlDispatch: (...args: ControlDispatch) => void = function (key, controlState, event) {
    if (key !== 'Rmb') {
      return;
    }

    const coordinates = {
      x: event.offsetX,
      y: event.offsetY
    }

    const items = getItemsAtPoint(coordinates);

    bus.emit('select', items);

    if (items.size > 0) {
      bus.emit('contextMenu', {
        coordinates,
        items: Array.from(items).reverse()
      });

      window.addEventListener('click', onElseWhereClick)
      window.addEventListener('wheel', onElseWhereClick)
      window.addEventListener('keydown', onElseWhereClick)
    }
  }

  bus.on('controlDispatch', onControlDispatch);

  const kill = function () {
    bus.off('controlDispatch', onControlDispatch);
  };

  return { kill };
}
