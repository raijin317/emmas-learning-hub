type Draw = (...args: never[]) => string;
interface ArtBook {
  /** name -> [width, height, draw] */
  book: Record<string, [number, number, Draw]>;
  pic(name: string, cls?: string): string;
  svg(width: number, height: number, inner: string, cls?: string): string;
  clover(size?: number, filled?: number, cls?: string): string;
  mascot(size?: number, cls?: string): string;
  covers: string[];
  cover(id: string): string;
  /** scene name -> draw */
  stage: Record<string, () => string>;
  scene(name: string): string;
  icon(name: string): string;
  sky(): string;
  hills(cls?: string): string;
  meadow(): string;
  family(): string;
  pupils(): string;
  stopShape(kind: string): string;
  /** 1 to 10 things over a basket. */
  basketOf(n: number, name?: string): string;
  wicker(): string;
  emptyBasket(): string;
  wave(): string;
  lamp(): string;
  engine(): string;
  scalePost(): string;
}
export const Art: ArtBook;
type Shape = (...args: (string | number | undefined)[]) => string;
export const Pen: Record<'P' | 'LN' | 'C' | 'O' | 'R' | 'T' | 'at', Shape>;
export function road(points: { x: number; y: number }[], height: number, walked: (k: number) => boolean): string;
