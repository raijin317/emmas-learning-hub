import { memo } from 'react';
import { Art } from './art/index.js';

/* Pictures are drawn as SVG text by our own code in src/art, never from data a person typed. */
interface Drawn { draw: string; className?: string }
/* Every drawing gets its own random-looking delays, so pictures never move in step. Only a really different picture is drawn again. */
const calm = (draw: string) => draw.replace(/--d:-[\d.]+s/g, '');
export const Svg = memo(function Svg({ draw, className = 'svg' }: Drawn) {
  return <span aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: draw }} />;
}, (a, b) => a.className === b.className && calm(a.draw) === calm(b.draw));
/** A picture by name. An unknown name shows the clover instead of breaking the page. */
export const Pic = ({ name, className }: { name: string | null; className?: string }) => <Svg className={className} draw={name && Object.hasOwn(Art.book, name) ? Art.pic(name) : Art.clover(60)} />;
/** A lesson's animated cover, or the clover when the picture set does not have it. */
export const Cover = ({ name, className }: { name: string; className?: string }) => <Svg className={className} draw={Art.covers.includes(name) ? Art.cover(name) : Art.clover(60)} />;
export const Icon = ({ name }: { name: string }) => <Svg draw={Art.icon(name)} />;
