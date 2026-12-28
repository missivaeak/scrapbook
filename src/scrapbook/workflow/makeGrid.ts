import { v4 } from "uuid";
import { Bus } from "../types/Bus"
import { PIXELS_PER_UNIT, WORLD_SIZE } from "../constants";
import { Item } from "../types/Item";

export type GridsOptions = {
  size: number;
  colour: string;
  thickness: number;
  axisThickness: number;
}

export type DrawGridAreaOptions = {

}

export default function makeGrid(bus: Bus, gridOptions: GridsOptions) {
  const gridItems = new Set<Item<'line'>>()
  const lineCount = Math.floor(WORLD_SIZE / gridOptions.size);
  const edge = WORLD_SIZE / 2;

  /** Axes cross */
  gridItems.add({
    id: v4(),
    type: 'line',
    payload: {
      length: WORLD_SIZE,
      angle: 0,
      thickness: gridOptions.axisThickness,
    },
    colour: gridOptions.colour,
    coordinates: {
      x: 0,
      y: edge
    },
    rotation: 0
  });

  gridItems.add({
    id: v4(),
    type: 'line',
    payload: {
      length: WORLD_SIZE,
      angle: 270,
      thickness: gridOptions.axisThickness
    },
    colour: gridOptions.colour,
    coordinates: {
      x: edge,
      y: 0
    },
    rotation: 0
  });

  /** Vertical lines */
  for (let vLine = 1; vLine < lineCount / 2; vLine++) {
    gridItems.add({
      id: v4(),
      type: 'line',
      payload: {
        length: WORLD_SIZE,
        angle: 0,
        thickness: gridOptions.thickness
      },
      colour: gridOptions.colour,
      coordinates: {
        x: vLine * gridOptions.size * -1,
        y: edge
      },
      rotation: 0
    });

    gridItems.add({
      id: v4(),
      type: 'line',
      payload: {
        length: WORLD_SIZE,
        angle: 0,
        thickness: gridOptions.thickness
      },
      colour: gridOptions.colour,
      coordinates: {
        x: vLine * gridOptions.size,
        y: edge
      },
      rotation: 0
    });
  }

  /** Horizontal lines */
  for (let hLine = 0; hLine < lineCount / 2; hLine++) {
    gridItems.add({
      id: v4(),
      type: 'line',
      payload: {
        length: WORLD_SIZE,
        angle: 270,
        thickness: gridOptions.thickness
      },
      colour: gridOptions.colour,
      coordinates: {
        x: edge,
        y: hLine * gridOptions.size * -1
      },
      rotation: 0
    })

    gridItems.add({
      id: v4(),
      type: 'line',
      payload: {
        length: WORLD_SIZE,
        angle: 270,
        thickness: gridOptions.thickness
      },
      colour: gridOptions.colour,
      coordinates: {
        x: edge,
        y: hLine * gridOptions.size
      },
      rotation: 0
    })
  }

  const withGridItems = function (callback: (item: Item<'line'>) => void) {
    return gridItems.forEach(callback);
  }

  const kill = function () {
    bus.removeListener('withGridItems', withGridItems);
  }

  bus.addListener('withGridItems', withGridItems);

  return { kill };
}
