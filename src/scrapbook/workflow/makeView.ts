import { Bus } from "../types/Bus";
import { PIXELS_PER_UNIT } from "../constants";
import { Coordinates } from "../types/Item";

export type ZoomOptions = {
  amount: number;
  origin?: Coordinates;
}

export default function makeView(bus: Bus) {
  const transform = new DOMMatrix();

  const onZoom = function ({ amount, origin }: ZoomOptions) {
    const currentScale = transform.a;
    const newScale = amount / 100;
    const scaling = newScale / currentScale;

    if (origin) {
      transform.scaleSelf(scaling, scaling, 1, origin.x, origin.y);

      return;
    }

    bus.emit('withCanvas', (canvas) => {
      const originX = ((canvas.height / 2) - transform.e) / scaling;
      const originY = ((canvas.width / 2) - transform.f) / scaling;

      transform.scaleSelf(scaling, scaling, 1, originX, originY);
    });
  }

  const onWithZoom = function (callback: (zoomAmount: number) => void) {
    callback(transform.a * 100);
  }

  const onPan = function ({ x, y }: Coordinates) {
    const scale = transform.a;

    transform.translateSelf(x / scale, y / scale);
  }

  const withMouseToWorld = function (mouseCoordinates: Coordinates, callback: (worldCoordinates: Coordinates) => void) {
    const scaledPixelsPerUnit = PIXELS_PER_UNIT * transform.a

    return callback({
      x: (mouseCoordinates.x - transform.e) / scaledPixelsPerUnit,
      y: (mouseCoordinates.y - transform.f) / scaledPixelsPerUnit
    })
  };

  const withMouseToView = function (mouseCoordinates: Coordinates, callback: (viewCoordinates: Coordinates) => void) {
    return callback({
      x: (mouseCoordinates.x - transform.e) / transform.a,
      y: (mouseCoordinates.y - transform.f) / transform.a
    })
  };

  const withTransform = function (callback: (transform: DOMMatrix) => void) {
    return callback(transform);
  }

  const render = function () {
    bus.emit('withContext', (context) => {
      context.reset();
      context.setTransform(transform)
      bus.emit('withGridItems', (item) => bus.emit('drawItem', item));
      bus.emit('withWorldItems', (item) => bus.emit('drawItem', item));
    });

    requestAnimationFrame(render);
  };

  const kill = function () {
    bus.off('zoom', onZoom);
    bus.off('pan', onPan);
    bus.off('withMouseToWorld', withMouseToWorld);
    bus.off('withMouseToView', withMouseToView);
    bus.off('withTransform', withTransform);
    bus.off('withZoom', onWithZoom);
  }

  bus.on('zoom', onZoom);
  bus.on('pan', onPan);
  bus.on('withMouseToWorld', withMouseToWorld);
  bus.on('withMouseToView', withMouseToView);
  bus.on('withTransform', withTransform);
  bus.on('withZoom', onWithZoom);

  render();

  return { kill };
}
