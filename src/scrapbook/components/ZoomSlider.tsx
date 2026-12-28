import { ChangeEvent, useCallback } from "react";
import { ZOOM_DEFAULT, ZOOM_MAX, ZOOM_MIN } from "../constants";

type ZoomSliderProps = {
  zoom?: number;
  setZoom?: (zoom: number) => void;
};

export default function ZoomSlider({ zoom, setZoom }: ZoomSliderProps) {
  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const zoomAmount = Number.parseInt(event.target.value);

      if (!Number.isNaN(zoomAmount)) {
        setZoom?.(zoomAmount);
      }
    },
    [setZoom]
  );

  const adjustZoom = useCallback(
    (adjustment: number) => {
      const current = zoom ?? ZOOM_DEFAULT;
      const amount = Math.max(
        ZOOM_MIN,
        Math.min(current + adjustment, ZOOM_MAX)
      );

      setZoom?.(amount);
    },
    [setZoom, zoom]
  );

  return (
    <menu className="zoom-slider">
      <span className="icon">🔎︎</span>
      <input
        type="range"
        value={zoom ?? ZOOM_DEFAULT}
        max={ZOOM_MAX}
        min={ZOOM_MIN}
        step="1"
        list="zoom-ticks"
        onChange={onChange}
      />
      <datalist id="zoom-ticks">
        <option value={ZOOM_DEFAULT} />
      </datalist>
      <button onClick={() => adjustZoom(10)}>+</button>
      <button onClick={() => adjustZoom(-10)}>-</button>
    </menu>
  );
}
