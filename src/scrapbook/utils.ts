import { Keybind, keybinds } from "./types/Controls";
import { ItemAddInstruction, ItemModifyInstruction } from "./types/Instruction";
import { Coordinates, Item, ItemType } from "./types/Item";

export function hasItemType<T extends ItemType>(instruction: ItemAddInstruction, itemType: T): instruction is ItemAddInstruction<Item<T>>
export function hasItemType<T extends ItemType>(instruction: ItemModifyInstruction, itemType: T): instruction is ItemModifyInstruction<Item<T>>
export function hasItemType<T extends ItemType>(instruction: ItemAddInstruction | ItemModifyInstruction, itemType: T): instruction is ItemAddInstruction<Item<T>> | ItemModifyInstruction<Item<T>> {
  return instruction.item.type === itemType;
}

export function getRandomColour() {
  function getRandomHex() {
    const ints = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F"];

    return ints[Math.floor(Math.random() * ints.length)];
  }
  let result = "#";

  for (let i = 0; i < 6; i++) {
    result += getRandomHex();
  }

  return result;
}

export function getRandomNiceColour() {
  const colours = [
    "#f4c7ff",
    "#ffdcc7",
    "#fcfccf",
    "#d1bdfc",
    "#ceeff5",
    "#e1f7c8",
    "#f7c8ce"
  ]

  return colours[Math.floor(Math.random() * colours.length)];
}

export function preventDefault(event: Event) {
  event.preventDefault()
}

export function isKeybound(key: string): key is Keybind {
  return keybinds.includes(key);
}

export function rectangleInItem(rectangle: BoundingBox, item: Item) {
  switch (item.type) {
    case "rectangle":
      return rectangleInRectangle(rectangle, item);
    case "circle":
      return rectangleInCircle(rectangle, item);
    default:
      return false;
  }
}

export function rectangleInCircle(rectangle: BoundingBox, item: Item<'circle'>) {
  const circle = {
    left: item.coordinates.x - item.payload.majorRadius,
    top: item.coordinates.y - item.payload.minorRadius,
    right: item.coordinates.x + item.payload.majorRadius,
    bottom: item.coordinates.y + item.payload.minorRadius
  }

  return !(rectangle.left > circle.right ||
    rectangle.right < circle.left ||
    rectangle.top > circle.bottom ||
    rectangle.bottom < circle.top);
}

export function rectangleInRectangle(rectangle: BoundingBox, item: Item<'rectangle'>) {
  const first = rectangle;
  const second = getRectangleBoundingBox(item);

  return !(first.left > second.right ||
    first.right < second.left ||
    first.top > second.bottom ||
    first.bottom < second.top);
}

export function pointInItem(point: Coordinates, item: Item) {
  switch (item.type) {
    case "rectangle":
      return pointInRectangle(point, item);
    case "circle":
      return pointInCircle(point, item);
    default:
      return false;
  }
}

export function pointInRectangle(point: Coordinates, rectangle: Item<'rectangle'>) {
  const left = rectangle.coordinates.x - (rectangle.payload.width / 2);
  const right = rectangle.coordinates.x + (rectangle.payload.width / 2);
  const bottom = rectangle.coordinates.y - (rectangle.payload.height / 2);
  const top = rectangle.coordinates.y + (rectangle.payload.height / 2);

  return point.x >= left && point.x <= right && point.y >= bottom && point.y <= top;
}

export function pointInCircle(point: Coordinates, circle: Item<'circle'>) {
  const cos = Math.cos(circle.rotation);
  const sin = Math.sin(circle.rotation);
  const dx = (point.x - circle.coordinates.x);
  const dy = (point.y - circle.coordinates.y);
  const tdx = cos * dx + sin * dy;
  const tdy = sin * dx - cos * dy;
  const rx = circle.payload.majorRadius;
  const ry = circle.payload.minorRadius;

  return (tdx * tdx) / (rx * rx) + (tdy * tdy) / (ry * ry) <= 1;
}

export function createDashedRectangle(rectangle: BoundingBox, lineIds: [string, string, string, string]): [Item<'line'>, Item<'line'>, Item<'line'>, Item<'line'>] {
  const height = Math.abs(rectangle.bottom - rectangle.top);
  const width = Math.abs(rectangle.right - rectangle.left);
  const thickness = 0.5;
  const dashLength = 7;

  const topDashedLine: Item<'line'> = {
    type: 'line',
    id: lineIds[0],
    payload: {
      length: width,
      thickness,
      dashLength,
      angle: 90
    },
    rotation: 0,
    coordinates: {
      x: rectangle.left,
      y: rectangle.top
    }
  };
  const leftDashedLine: Item<'line'> = {
    type: 'line',
    id: lineIds[1],
    payload: {
      length: height,
      thickness,
      dashLength,
      angle: 180
    },
    rotation: 0,
    coordinates: {
      x: rectangle.left,
      y: rectangle.top
    }

  };
  const rightDashedLine: Item<'line'> = {
    type: 'line',
    id: lineIds[2],
    payload: {
      length: height,
      thickness,
      dashLength,
      angle: 0
    },
    rotation: 0,
    coordinates: {
      x: rectangle.right,
      y: rectangle.bottom
    }
  };
  const bottomDashedLine: Item<'line'> = {
    type: 'line',
    id: lineIds[3],
    payload: {
      length: width,
      thickness,
      dashLength,
      angle: -90
    },
    rotation: 0,
    coordinates: {
      x: rectangle.right,
      y: rectangle.bottom
    }
  };

  return [topDashedLine, bottomDashedLine, leftDashedLine, rightDashedLine];
}

export type BoundingBox = {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export function getItemBoundingBox(item: Item): BoundingBox | null {
  switch (item.type) {
    case "rectangle":
      return getRectangleBoundingBox(item);
    case "circle":
      return getCircleBoundingBox(item);
    default:
      return null;
  }
}

export function getRectangleBoundingBox(item: Item<'rectangle'>): BoundingBox {
  const halfWidth = item.payload.width / 2;
  const halfHeight = item.payload.height / 2;

  return {
    left: item.coordinates.x - halfWidth,
    top: item.coordinates.y - halfHeight,
    right: item.coordinates.x + halfWidth,
    bottom: item.coordinates.y + halfHeight
  };
}


export function getCircleBoundingBox(item: Item<'circle'>): BoundingBox {
  return {
    left: item.coordinates.x - item.payload.majorRadius,
    top: item.coordinates.y - item.payload.minorRadius,
    right: item.coordinates.x + item.payload.majorRadius,
    bottom: item.coordinates.y + item.payload.minorRadius
  };
}

export function parseStringBoolean(str: string | null) {
  if (str === "true") return true;
  if (str === "false") return false;
  return null;
}
