type ConnectionStatusProps = {
  connectionStatus?: ConnectionStatus;
};

export type ConnectionStatus = {
  latency: number;
  online: boolean;
};

export default function ConnectionStatusHUD({
  connectionStatus,
}: ConnectionStatusProps) {
  return (
    <div
      className="connection-status"
      title={
        connectionStatus?.online ? connectionStatus.latency + "ms" : "offline"
      }
    >
      <div
        className={`connection-status-icon ${
          connectionStatus?.online ? "" : "loading"
        }`}
      >
        <div className="connection-status-icon-bar" />
        <div className="connection-status-icon-bar" />
        <div className="connection-status-icon-bar" />
      </div>
    </div>
  );
}
