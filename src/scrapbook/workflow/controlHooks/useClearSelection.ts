
import { Bus } from "@/scrapbook/types/Bus";
import { ControlDispatch } from "@/scrapbook/types/Controls";

export default function useClearSelection(bus: Bus) {
  const onControlDispatch: (...args: ControlDispatch) => void = function (key, controlState, _) {
    if (key !== 'Escape') {
      return;
    }

    bus.emit('select', new Set());
  }

  const kill = function () {
    bus.off('controlDispatch', onControlDispatch);
  };

  bus.on('controlDispatch', onControlDispatch);

  return { kill };
}
