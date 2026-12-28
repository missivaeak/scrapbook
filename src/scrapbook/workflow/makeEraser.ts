import { Bus } from "../types/Bus";

export default function makeEraser(bus: Bus) {

  const kill = function() {}

  return { kill };
}