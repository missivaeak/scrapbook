import { Bus } from "@/scrapbook/types/Bus";
import { ControlDispatch } from "@/scrapbook/types/Controls";

export default function usePan(bus: Bus) {
  const onControlDispatch: (...args: ControlDispatch) => void = function(key, controlState, _) {
    if (!(key === 'Lmb' && controlState.altPressed)) {
      return;
    }
    
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  const onMouseUp = function(_: MouseEvent) {
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('mousemove', onMouseMove);
  }
  
  const onMouseMove = function(event: MouseEvent) {
    bus.emit('pan', {
      x: event.movementX,
      y: event.movementY
    })
  };

  bus.on('controlDispatch', onControlDispatch);

  const kill = function() {
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('mousemove', onMouseMove);
    bus.off('controlDispatch', onControlDispatch);
  };

  return { kill };
}