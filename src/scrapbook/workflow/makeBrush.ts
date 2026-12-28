import { Item } from "../types/Item";
import { Bus } from "../types/Bus";
import { DEFAULT_COLOUR, PIXELS_PER_UNIT, TAU, DEFAULT_BORDER_THICKNESS, DEFAULT_BORDER_COLOUR } from "../constants";

export default function makeBrush(bus: Bus) {
  const onDrawItem = function (item: Item) {
    switch (item.type) {
      case 'rectangle':
        return drawRectangle(item);
      case 'line':
        return drawLine(item);
      case 'circle':
        return drawCircle(item);
    }
  }

  const drawRectangle = function (item: Item<'rectangle'>) {
    bus.emit('withContext', (context) => {
      context.beginPath();
      context.rect(
        (item.coordinates.x - (item.payload.width / 2)) * PIXELS_PER_UNIT,
        (item.coordinates.y - (item.payload.height / 2)) * PIXELS_PER_UNIT,
        item.payload.width * PIXELS_PER_UNIT,
        item.payload.height * PIXELS_PER_UNIT,
      )

      if (item.colour) {
        context.fillStyle = item.colour;
        context.fill();
      }

      if (item.secondaryColour) {
        context.lineWidth = DEFAULT_BORDER_THICKNESS;
        context.strokeStyle = item.secondaryColour ?? DEFAULT_BORDER_COLOUR;
        context.stroke();
      }
    })
  }

  const drawLine = function (item: Item<'line'>) {
    bus.emit('withContext', (context) => {
      const xStart = item.coordinates.x * PIXELS_PER_UNIT;
      const yStart = item.coordinates.y * PIXELS_PER_UNIT;
      const length = item.payload.length * PIXELS_PER_UNIT;
      const angle = item.payload.angle;
      const radians = (angle - 90) * TAU / 360;
      const xEnd = xStart + (Math.cos(radians) * length);
      const yEnd = yStart + (Math.sin(radians) * length);

      context.beginPath();

      if (item.payload.dashLength) {
        context.setLineDash([item.payload.dashLength, item.payload.dashLength * 1.5]);
      }

      context.moveTo(xStart, yStart);
      context.lineTo(xEnd, yEnd);

      context.strokeStyle = item.colour ?? DEFAULT_COLOUR;
      context.lineWidth = item.payload.thickness ?? 1;
      context.stroke();

      context.setLineDash([])
    });
  }

  const drawCircle = function (item: Item<'circle'>) {
    bus.emit('withContext', (context) => {
      context.beginPath()
      context.ellipse(
        item.coordinates.x * PIXELS_PER_UNIT,
        item.coordinates.y * PIXELS_PER_UNIT,
        item.payload.minorRadius * PIXELS_PER_UNIT,
        item.payload.majorRadius * PIXELS_PER_UNIT,
        (item.rotation - 90) * TAU / 360,
        0,
        360
      )

      if (item.colour) {
        context.fillStyle = item.colour ?? DEFAULT_COLOUR;
        context.fill();
      }

      if (item.secondaryColour) {
        context.lineWidth = DEFAULT_BORDER_THICKNESS;
        context.strokeStyle = item.secondaryColour ?? DEFAULT_BORDER_COLOUR;
        context.stroke();
      }
    });
  }

  const kill = function () {
    bus.off('drawItem', onDrawItem);
  }

  bus.on('drawItem', onDrawItem);

  return { kill };
}
