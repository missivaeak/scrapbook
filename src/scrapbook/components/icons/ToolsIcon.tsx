import { CSSProperties } from "react";

export default function ToolsIcon({ styles }: { styles?: CSSProperties }) {
  return (
    <span
      className="icon"
      style={{
        width: "1em",
        height: "1em",
        lineHeight: "1em",
        ...styles,
      }}
    >
      🛠
    </span>
  );
}
