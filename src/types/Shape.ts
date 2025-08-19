export type CircleShape = {
  majorRadius: number;
  minorRadius: number;
  angle: number;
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
