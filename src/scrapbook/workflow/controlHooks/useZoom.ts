import { ZOOM_MAX, ZOOM_MIN, ZOOM_SENSITIVITY } from "@/scrapbook/constants";
import { Bus } from "@/scrapbook/types/Bus";
import { ControlDispatch } from "@/scrapbook/types/Controls";
import { ZoomOptions } from "../makeView";
import { Coordinates } from "@/scrapbook/types/Item";

export default function useZoom(bus: Bus) {
  const adjustZoom = function(adjustment: number, mouseCoords: Coordinates) {
    bus.emit('withMouseToView', { x: mouseCoords.x, y: mouseCoords.y }, ({ x, y }) => {
      bus.emit('withZoom', (zoomAmount) => {
        const amount = Math.max(ZOOM_MIN, Math.min(zoomAmount + adjustment, ZOOM_MAX));
        const zoomOptions: ZoomOptions = {
          amount,
          origin: { x, y }
        };
    
        bus.emit('zoom', zoomOptions);
      })
    })
  };

  const onControlDispatch: (...args: ControlDispatch) => void = function(key, controlState, event) {
    if (key === 'Mwu') {
      adjustZoom(ZOOM_SENSITIVITY * -1, { x: event.offsetX, y: event.offsetY });
    }

    if (key === 'Mwd') {
      adjustZoom(ZOOM_SENSITIVITY, { x: event.offsetX, y: event.offsetY });
    }
  }

  bus.on('controlDispatch', onControlDispatch);

  const kill = function() {
    bus.off('controlDispatch', onControlDispatch);
  };

  return { kill };
}