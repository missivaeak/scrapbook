export type CircleShape = {
  majorRadius: number;
  minorRadius: number;
}

export type RectangleShape = {
  height: number;
  width: number;
}

export type LineShape = {
  angle: number;
  length: number;
  thickness?: number;
  dashLength?: number;
}
