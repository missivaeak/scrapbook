import { v4 } from "uuid";
import { THROTTLE } from "../constants";
import type { Bus } from "../types/Bus";
import type { Instruction, InstructionDirection } from "../types/Instruction";

function getCookie(cookieName: string) {
  const cookies = document.cookie
    .split(", ")
    .reduce<Record<string, string>>((acc, cookie) => {
      const [key, value] = cookie.split("=");
      acc[key] = value;
      return acc;
    }, {});

  return cookies[cookieName] ?? null;
}

export default function makeSocket(bus: Bus) {
  const hydrationQueries = ["item", "chat", "note"].map((query) => ({
    type: "query",
    query,
  }));
  const deferredModifyInstructions = new Map<
    string,
    Instruction<"item.modify">
  >();
  const unsentInstructions = new Set<Instruction>();
  const token = getCookie("access-token");
  let socket: WebSocket;

  const pulse = setInterval(() => {
    sendUnsentInstructions();
    sendDeferredInstructions();
  }, THROTTLE);

  const sendUnsentInstructions = () => {
    unsentInstructions.forEach((instruction) => send(instruction));
    unsentInstructions.clear();
  };

  const sendDeferredInstructions = () => {
    deferredModifyInstructions.forEach((instruction) => send(instruction));
    deferredModifyInstructions.clear();
  };

  const connect = () => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(`${protocol}//${window.location.host}`, token);

    socket.addEventListener("open", onOpen);
    socket.addEventListener("close", onClose);

    return socket;
  };

  const onOpen = (_: Event) => {
    socket.addEventListener("message", onMessage);
    bus.off("instruction", onInstructionOffline);
    bus.on("instruction", onInstruction);
    bus.emit("connectionStatusUpdate", { online: true });

    for (const query of hydrationQueries) {
      socket.send(JSON.stringify(query));
    }
  };

  const onMessage = async (message: MessageEvent<string>) => {
    let payload: Instruction;

    try {
      payload = JSON.parse(await message.data) as Instruction;
    } catch (outerError) {
      console.warn(
        "Unrecognised websocket message, interpret as error message:",
        message.data,
      );

      try {
        payload = {
          type: "chat.add",
          chatMessage: {
            id: v4(),
            from: "error",
            to: "",
            message: `Unrecognised websocket message: ${message.data}`,
          },
        };
      } catch (innerError) {
        console.error(innerError, outerError);
        return;
      }
    }

    bus.emit("instruction", payload, "incoming");
  };

  const onInstructionOffline = (
    instruction: Instruction,
    direction?: InstructionDirection,
  ) => {
    if (direction === "incoming") return;

    unsentInstructions.add(instruction);
  };

  const onInstruction = (
    instruction: Instruction,
    direction?: InstructionDirection,
  ) => {
    if (direction === "incoming") return;

    switch (instruction.type) {
      case "item.modify":
        return deferredSend(instruction);
      default:
        return send(instruction);
    }
  };

  const deferredSend = (instruction: Instruction<"item.modify">) => {
    const deferredInstruction = deferredModifyInstructions.get(instruction.id);

    if (deferredInstruction) {
      for (const [key, value] of Object.entries(deferredInstruction.item)) {
        // @ts-expect-error
        deferredInstruction.item[key] = value;
      }

      return;
    }

    return deferredModifyInstructions.set(instruction.id, instruction);
  };

  const send = (instruction: Instruction, direction?: InstructionDirection) => {
    try {
      socket.send(JSON.stringify(instruction));
    } catch (e) {
      // console.error("Error sending instruction to websocket server:", e);
      onInstructionOffline(instruction, direction);
    }
  };

  const kill = () => {
    clearInterval(pulse);
    bus.off("instruction", onInstruction);
    socket.removeEventListener("message", onMessage);
    socket.removeEventListener("open", onOpen);
    socket.removeEventListener("close", onClose);
    socket.close();
  };

  const onClose = (_: CloseEvent) => {
    console.warn("Lost websocket connection, trying to reconnect...");

    bus.emit("connectionStatusUpdate", { online: false });
    bus.off("instruction", onInstruction);
    bus.off("instruction", onInstructionOffline);
    bus.on("instruction", onInstructionOffline);

    socket.close();
    socket = connect();
  };

  bus.on("instruction", onInstructionOffline);

  // fetch('/api/scrapbook-token').then((res: Response) => {
  //   return res.json();
  // }).then((body: any) => {
  //   token = body?.token || '';
  //   socket = connect();
  // });
  socket = connect();

  return { kill };
}
