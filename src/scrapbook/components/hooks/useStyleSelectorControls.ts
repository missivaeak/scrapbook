
import { useCallback, useEffect, useState } from "react";
import { Bus } from "../../types/Bus";
import { ColourStateKey, StyleState, StyleStateKey } from "@/scrapbook/types/Controls";

export type StyleSelectorControls = {
  foreground: string;
  background: string;
  setColour: (key: ColourStateKey, colour: string) => void;
  bordersEnabled: boolean;
  fillEnabled: boolean;
  setStyle: (key: StyleStateKey, style: boolean) => void;
};

export default function useStyleSelectorControls(bus?: Bus) {
  const [foreground, setForeground] = useState("#000000")
  const [background, setBackground] = useState("#ffffff")
  const [fillEnabled, setFillEnabled] = useState(true)
  const [bordersEnabled, setBordersEnabled] = useState(true)

  const setColour = useCallback((key: ColourStateKey, colour: string) => {
    bus?.emit('colour', key, colour)
  }, [bus]);

  const setStyle = useCallback((key: StyleStateKey, style: boolean) => {
    bus?.emit('style', key, style);
  }, [bus]);

  useEffect(() => {
    if (!bus) return;

    const onColour = function (key: ColourStateKey, colour: string) {
      switch (key) {
        case 'foreground':
          return setForeground(colour);
        case 'background':
          return setBackground(colour);
      }
    };

    const onStyle = function (key: StyleStateKey, style: boolean) {
      switch (key) {
        case 'fillEnabled':
          return setFillEnabled(style);
        case 'bordersEnabled':
          return setBordersEnabled(style);
      }
    };

    bus.emit('withColour', (colour) => {
      setForeground(colour.foreground);
      setBackground(colour.background);
    });

    bus.emit('withStyle', (style) => {
      setFillEnabled(style.fillEnabled);
      setBordersEnabled(style.bordersEnabled);
    });

    bus.on('colour', onColour);
    bus.on('style', onStyle);

    return () => {
      bus.off('colour', onColour);
      bus.off('style', onStyle);
    };
  }, [bus]);

  return {
    background,
    foreground,
    setColour,
    fillEnabled,
    bordersEnabled,
    setStyle
  };
}
