
import { useState } from "react";
import ConnectionStatusHUD from "./ConnectionStatusHUD";
import ContextMenu from "./ContextMenu";
import useScrapbook from "./hooks/useScrapbook";
import StyleSelector from "./StyleSelector";
import ToolSelector from "./ToolSelector";
import ZoomSlider from "./ZoomSlider";

export default function Canvas() {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const {
    zoomControls,
    connectionStatus,
    toolSelectorControls,
    contextMenuControls,
    styleSelectorControls,
  } = useScrapbook(canvas);

  return (
    <>
      <div className="left-menu-drawer">
        <ToolSelector {...toolSelectorControls} />
        <StyleSelector {...styleSelectorControls} />
      </div>
      <ZoomSlider {...zoomControls} />
      <ConnectionStatusHUD connectionStatus={connectionStatus} />
      <ContextMenu {...contextMenuControls} />
      <canvas id="scrapbook-canvas" ref={setCanvas} />
    </>
  );
}
