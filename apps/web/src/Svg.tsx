import { Art } from './art/index.js';

/* Pictures are drawn as SVG text by our own code in src/art, never from data a person typed. */
export function Svg({ draw, className = 'svg' }: { draw: string; className?: string }) {
  return <span aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: draw }} />;
}
/** A picture by name. An unknown name shows the clover instead of breaking the page. */
export const Pic = ({ name, className }: { name: string | null; className?: string }) => <Svg className={className} draw={name && Object.hasOwn(Art.book, name) ? Art.pic(name) : Art.clover(60)} />;
/** A lesson's animated cover, or the clover when the picture set does not have it. */
export const Cover = ({ name, className }: { name: string; className?: string }) => <Svg className={className} draw={Art.covers.includes(name) ? Art.cover(name) : Art.clover(60)} />;
export const Icon = ({ name }: { name: string }) => <Svg draw={Art.icon(name)} />;
