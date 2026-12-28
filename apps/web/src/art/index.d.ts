type Draw = (...args: never[]) => string;
interface ArtBook {
  /** name -> [width, height, draw] */
  book: Record<string, [number, number, Draw]>;
  pic(name: string, cls?: string): string;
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
}
export const Art: ArtBook;
export function road(points: { x: number; y: number }[], height: number, upTo: number): string;
