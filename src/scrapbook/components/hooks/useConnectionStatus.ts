import { useEffect, useState } from "react";
import { Bus } from "../../types/Bus";
import { ConnectionStatus } from "../ConnectionStatusHUD";

export default function useConnectionStatus(bus?: Bus) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({ online: false, latency: 0 });

  useEffect(() => {
    if (!bus) return;

    const onConnectionStatusUpdated = function (updatedConnectionStatus: Partial<ConnectionStatus>) {
      setConnectionStatus({
        ...connectionStatus,
        ...updatedConnectionStatus,
      });
    }

    bus.on('connectionStatusUpdate', onConnectionStatusUpdated);

    return () => {
      bus.off('connectionStatusUpdate', onConnectionStatusUpdated)
    };
  }, [bus]);

  return connectionStatus
}
