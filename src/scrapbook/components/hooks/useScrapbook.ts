
import { useEffect, useState } from "react";
import makeScrapbook from "../../workflow/makeScrapbook";
import { ConnectionStatus } from "../ConnectionStatusHUD";
import useZoomControls, { ZoomControls } from "./useZoomControls";
import { Bus } from "../../types/Bus";
import useConnectionStatus from "./useConnectionStatus";
import useToolSelectorControls, { ToolSelectorControls } from "./useToolSelectorControls";
import { ContextMenuControls } from "./useContextMenu";
import useContextMenuControls from "./useContextMenu";
import { StyleSelectorControls } from "./useStyleSelectorControls";
import useStyleSelectorControls from "./useStyleSelectorControls";

type ScrapbookHook = {
  zoomControls?: ZoomControls;
  connectionStatus?: ConnectionStatus;
  toolSelectorControls?: ToolSelectorControls;
  contextMenuControls?: ContextMenuControls;
  styleSelectorControls?: StyleSelectorControls;
}

export default function useScrapbook(canvas: HTMLCanvasElement | null): ScrapbookHook {
  const [bus, setBus] = useState<Bus>();
  const connectionStatus = useConnectionStatus(bus);
  const zoomControls = useZoomControls(bus);
  const toolSelectorControls = useToolSelectorControls(bus);
  const contextMenuControls = useContextMenuControls(bus);
  const styleSelectorControls = useStyleSelectorControls(bus);

  useEffect(() => {
    if (!canvas) return;

    const dimensions = {
      width: window.innerWidth,
      height: window.innerHeight
    }
    const { kill, bus, resize } = makeScrapbook({ canvas, dimensions });

    const onResize = function (_: Event) {
      resize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    }

    setBus(bus)
    window.addEventListener("resize", onResize);

    /** Teardown */
    return () => {
      window.removeEventListener("resize", onResize);
      kill;
    }
  }, [canvas])

  return { connectionStatus, zoomControls, toolSelectorControls, contextMenuControls, styleSelectorControls };
}
