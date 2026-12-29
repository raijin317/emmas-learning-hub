/* Word, Excel and PowerPoint files are zip files full of XML. This reads both, without any extra library.
   The files come from outside, so sizes are limited, nothing is written to disk here, and links are never followed. */
import { inflateRawSync } from 'node:zlib';

const MB = 1024 * 1024, MAX_PART = 60 * MB, MAX_ALL = 200 * MB, MAX_DEPTH = 400;
export class Unreadable extends Error {}
const broken = () => new Unreadable('File bị hỏng hoặc tải về chưa đủ. Bạn thử mở bằng Office rồi lưu lại.');

/** The parts of a zip file by name. A part is unpacked when it is asked for. */
export function unzip(bytes: Buffer): Map<string, () => Buffer> {
  let end = bytes.length - 22;
  while (end >= 0 && bytes.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw broken();
  const parts = new Map<string, () => Buffer>();
  let at = bytes.readUInt32LE(end + 16), used = 0;
  for (let left = bytes.readUInt16LE(end + 10); left > 0; left--) {
    if (at + 46 > bytes.length || bytes.readUInt32LE(at) !== 0x02014b50) throw broken();
    const flags = bytes.readUInt16LE(at + 8), method = bytes.readUInt16LE(at + 10), packed = bytes.readUInt32LE(at + 20), size = bytes.readUInt32LE(at + 24), start = bytes.readUInt32LE(at + 42);
    const nameLength = bytes.readUInt16LE(at + 28), name = bytes.toString('utf8', at + 46, at + 46 + nameLength);
    at += 46 + nameLength + bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32);
    parts.set(name, () => {
      if (flags & 1) throw new Unreadable('File đang đặt mật khẩu. Bạn bỏ mật khẩu rồi lưu lại.');
      if (start + 30 > bytes.length || bytes.readUInt32LE(start) !== 0x04034b50) throw broken();
      if (size > MAX_PART || (used += size) > MAX_ALL) throw new Unreadable('Nội dung trong file quá lớn. Bạn tách thành file nhỏ hơn.');
      const from = start + 30 + bytes.readUInt16LE(start + 26) + bytes.readUInt16LE(start + 28), data = bytes.subarray(from, from + packed);
      if (method === 0) return data;
      if (method !== 8) throw broken();
      /* The size written in the file may be a lie, so unpacking stops at that size. */
      try { return inflateRawSync(data, { maxOutputLength: Math.max(size, 1) }); } catch { throw broken(); }
    });
  }
  return parts;
}

export interface Tag { name: string; attrs: Record<string, string>; kids: (Tag | string)[] }
const NAMED: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
const plain = (text: string) => text.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|(\w+));/gi, (all, hex?: string, dec?: string, name?: string) => {
  if (name) return NAMED[name] ?? all;
  const code = hex ? parseInt(hex, 16) : Number(dec);
  return code <= 0x10ffff ? String.fromCodePoint(code) : all;
});
/** Only what Office writes: tags, attributes and text. Document types and their entities are ignored, so a file cannot pull in another one. */
export function xml(text: string): Tag {
  const root: Tag = { name: '', attrs: {}, kids: [] }, open = [root];
  for (const m of text.matchAll(/<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<[?!][^>]*>|<\/([^\s>]+)\s*>|<([^\s/>]+)([^>]*?)(\/?)>|([^<]+)/g)) {
    const [, cdata, end, start, attrs, selfClosed, words] = m, top = open.at(-1)!, closing = end?.replace(/^x:/, ''), name = start?.replace(/^x:/, ''); // some programs write <x:row> for <row>
    if (cdata !== undefined) top.kids.push(cdata);
    else if (words !== undefined) top.kids.push(plain(words));
    else if (closing) { if (open.length > 1 && top.name === closing) open.pop(); }
    else if (name) {
      const tag: Tag = { name, attrs: {}, kids: [] };
      for (const a of attrs!.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) tag.attrs[a[1]!] = plain(a[2] ?? a[3] ?? '');
      top.kids.push(tag);
      if (!selfClosed && open.push(tag) > MAX_DEPTH) throw broken();
    }
  }
  return root;
}
/** Every tag with this name, at any depth, in reading order. */
export const all = (tag: Tag, name: string): Tag[] => tag.kids.flatMap(k => (typeof k === 'string' ? [] : k.name === name ? [k] : all(k, name)));
export const first = (tag: Tag, name: string): Tag | undefined => all(tag, name)[0];
export const child = (tag: Tag, name: string): Tag | undefined => tag.kids.find((k): k is Tag => typeof k !== 'string' && k.name === name);
export const words = (tag: Tag): string => tag.kids.map(k => (typeof k === 'string' ? k : words(k))).join('');
