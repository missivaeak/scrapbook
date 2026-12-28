import { ChangeEvent } from "react";
import { StyleSelectorControls } from "./hooks/useStyleSelectorControls";
import ColourWheelIcon from "./icons/ColourWheelIcon";
import { ColourStateKey, StyleStateKey } from "../types/Controls";
import FillIcon from "./icons/FillIcon";
import BorderIcon from "./icons/BorderIcon";
import BorderlessIcon from "./icons/BorderlessIcon";
import FillessIcon from "./icons/FillessIcon";
import ToggleButton from "./ToggleButton";

type StyleSelectorProps = Partial<StyleSelectorControls>;

export default function StyleSelector({
  foreground,
  background,
  setColour,
  bordersEnabled,
  fillEnabled,
  setStyle,
}: StyleSelectorProps) {
  const makeOnColourChange = function (key: ColourStateKey) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setColour?.(key, event.target.value);
    }
  };

  const makeOnStyleToggle = function (key: StyleStateKey) {
    return (value: boolean) => {
      setStyle?.(key, value);
    }
  };

  return (
    <menu className="style-selector">
      <div className="style-label">
        <ColourWheelIcon />
      </div>
      <div className="colour-selector-widget">
        <input type="color" value={foreground} onChange={makeOnColourChange('foreground')} />
        <input type="color" value={background} onChange={makeOnColourChange('background')} />
      </div>
      <ToggleButton disabled={!bordersEnabled} onToggle={makeOnStyleToggle('fillEnabled')} toggled={fillEnabled ?? true} iconOn={<FillIcon />} iconOff={<FillessIcon />} />
      <ToggleButton disabled={!fillEnabled} onToggle={makeOnStyleToggle('bordersEnabled')} toggled={bordersEnabled ?? true} iconOn={<BorderIcon />} iconOff={<BorderlessIcon />} />
    </menu>
  );
}

