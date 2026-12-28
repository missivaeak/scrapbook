export const toolTypes = ["select", "drawCircle", "drawRectangle"] as const;
export type ToolType = typeof toolTypes[number];

export function isToolType(tool: string): tool is ToolType {
  return toolTypes.includes(tool);
}
