export const localisation = {
  circle: 'Circle',
  rectangle: 'Rectangle',
  line: 'Line',
  text: 'Text',
  image: 'Image'
} as const;

export function localise(key: keyof typeof localisation): typeof localisation[typeof key] {
  return localisation[key];
}
