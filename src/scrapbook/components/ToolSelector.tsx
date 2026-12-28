import { FC } from "react";
import ArrowCrossIcon from "./icons/ArrowCrossIcon";
import DashedSquareIcon from "./icons/DashedSquareIcon";
import SquareIcon from "./icons/SquareIcon";
import CircleIcon from "./icons/CircleIcon";
import ToolsIcon from "./icons/ToolsIcon";
import { ToolType } from "../types/Tools";
import { ToolSelectorControls } from "./hooks/useToolSelectorControls";

type ToolSelectorProps = Partial<ToolSelectorControls>;

type Tool = {
  component: FC;
  type: ToolType;
};

export default function ToolSelector({
  currentTool,
  setCurrentTool,
}: ToolSelectorProps) {
  const tools: Tool[] = [
    {
      component: DashedSquareIcon,
      type: "select",
    },
    {
      component: CircleIcon,
      type: "drawCircle",
    },
    {
      component: SquareIcon,
      type: "drawRectangle",
    },
  ];

  return (
    <menu className="tool-selector">
      <div className="tool-label">
        <ToolsIcon />
      </div>
      {tools.map((tool, i) => (
        <button
          name={tool.type}
          onClick={() => setCurrentTool?.(tool.type)}
          key={i}
          className={tool.type === currentTool ? "active" : ""}
        >
          <tool.component />
        </button>
      ))}
    </menu>
  );
}
