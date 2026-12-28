import { JSX, useState } from "react";

type ToggleButtonProps = {
  toggled: boolean;
  onToggle: (value: boolean) => void;
  iconOn: JSX.Element;
  iconOff: JSX.Element;
  disabled?: boolean;
};

export default function ToggleButton({ onToggle, iconOn, iconOff, toggled, disabled }: ToggleButtonProps) {
  const onClick = function () {
    onToggle(!toggled);
  };

  return <button disabled={disabled === true} onClick={onClick}>{toggled ? iconOn : iconOff}</button>
}
