import EventEmitter from "events";
import { Bus } from "../types/Bus";
import makeWorld from "./makeWorld";
import makeBrush from "./makeBrush";
import makeControls from "./makeControls";
import makeView from "./makeView";
import makeGrid, { GridsOptions } from "./makeGrid";
import makeSocket from "./makeSocket";

export type Dimensions = {
  width: number,
  height: number
}

type MakeScrapbookProps = {
  canvas: HTMLCanvasElement,
  dimensions: Dimensions
};

export default function makeScrapbook({ canvas, dimensions }: MakeScrapbookProps) {
  const bus: Bus = new EventEmitter();
  const context = canvas.getContext('2d');
  const gridOptions: GridsOptions = {
    size: 1,
    colour: "#000000",
    thickness: 0.1,
    axisThickness: 1,
  }

  if (!context) throw new Error("Canvas 2D context unavailable");

  bus.on('withCanvas', (callback) => callback(canvas));
  bus.on('withContext', (callback) => callback(context));

  const world = makeWorld(bus);
  const brush = makeBrush(bus);
  const controls = makeControls(bus);
  const view = makeView(bus);
  const grid = makeGrid(bus, gridOptions);
  const socket = makeSocket(bus);

  /** Set up the canvas size and center the view */
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;
  bus.emit('pan', { x: canvas.width / 2, y: canvas.height / 2 });

  /** Should be called when the window size changes */
  const resize = function (dimensions: Dimensions) {
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
  };

  const kill = function () {
    socket.kill();
    context.reset();
    world.kill();
    brush.kill();
    view.kill();
    grid.kill();
    controls.kill();
    bus.removeAllListeners();
  }

  return { kill, bus, resize };
}
