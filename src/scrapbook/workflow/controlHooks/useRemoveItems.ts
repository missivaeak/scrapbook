import { Bus } from "@/scrapbook/types/Bus";
import { ControlDispatch } from "@/scrapbook/types/Controls";

export default function useRemoveItems(bus: Bus) {
  const onControlDispatch: (...args: ControlDispatch) => void = function (key, controlState, _) {
    if (key !== 'Delete') {
      return;
    }

    bus.emit('withControlState', (controlState) => {
      controlState.selectedItems.forEach((item) => {
        bus.emit('instruction', {
          type: 'item.remove',
          id: item.id
        });
      });
    });
  }

  const kill = function () {
    bus.off('controlDispatch', onControlDispatch);
  };

  bus.on('controlDispatch', onControlDispatch);

  return { kill };
}
