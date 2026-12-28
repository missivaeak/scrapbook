import { CircleShape, LineShape, RectangleShape } from "./Shape";

export const itemTypes = ['rectangle', 'image', 'text', 'line', 'circle'] as const;
export type ItemType = typeof itemTypes[number];

type ItemMap = {
  rectangle: RectangleItem & CommonItem;
  line: LineItem & CommonItem;
  circle: CircleItem & CommonItem;
  image: ImageItem & CommonItem;
  text: TextItem & CommonItem;
}

type ItemTransformMap = {
  [T in ItemType]: [Item<T>, (viewItem: Item<T>) => void]
}

export type ItemTransform = ItemTransformMap[ItemType];


export type Item<T extends ItemType = ItemType> = ItemMap[T];
export type ItemWithoutId<T extends ItemType = ItemType> = Omit<ItemMap[T], 'id'>;

export type CommonItem = {
  id: string;
  coordinates: Coordinates;
  rotation: number;
  persist?: boolean;
  colour?: string;
  secondaryColour?: string;
  collision?: Collision;
}

export type Coordinates = {
  x: number;
  y: number;
};

export type LineItem = {
  type: 'line';
  payload: LineShape;
}

export type RectangleItem = {
  type: 'rectangle';
  payload: RectangleShape;
}

export type CircleItem = {
  type: 'circle';
  payload: CircleShape;
}

export type ImageItem = {
  type: 'image';
  payload: string;
}

export type TextItem = {
  type: 'text';
  payload: string;
}

type CollisionShapes = RectangleShape | CircleShape;

export type Collision<T extends CollisionShapes = CollisionShapes> = {
  shape: T;
  offset?: Coordinates;
  rotation?: number;
}
