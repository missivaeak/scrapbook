import { CSSProperties } from "react";

export default function ColourWheelIcon({ styles }: { styles?: CSSProperties }) {
  return (
    <span
      className="icon colour-wheel-icon"
      style={{
        width: "1em",
        height: "1em",
        lineHeight: "1em",
        ...styles,
      }}
    >
      &nbsp;
    </span>
  );
}
