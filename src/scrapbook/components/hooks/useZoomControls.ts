import { useEffect, useState } from "react";
import { Bus } from "../../types/Bus";
import { ZoomOptions } from "../../workflow/makeView";
import { ZOOM_DEFAULT } from "../../constants";

export type ZoomControls = {
  zoom: number;
  setZoom: (zoom: number) => void;
};

export default function useZoomControls(bus?: Bus) {
  const [zoomControls, setZoomControls] = useState<ZoomControls>({ zoom: ZOOM_DEFAULT, setZoom: () => {} });
  
  useEffect(() => {
    if (!bus) return;
    const onZoom = function(zoomOptions: ZoomOptions) {
      setZoomControls({
        setZoom,
        zoom: zoomOptions.amount,
      });
    }

    const setZoom = function(zoom: number) {
      bus.emit('zoom', { amount: zoom })
    }

    setZoomControls({
      ...zoomControls,
      setZoom
    })

    bus.on('zoom', onZoom);

    return () => {
      bus.off('zoom', onZoom)
    };
  }, [bus]);

  return zoomControls
}