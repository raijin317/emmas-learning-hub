/* Turns a Word, Excel or PowerPoint file into plain Markdown plus its pictures, so lessons can be written from it.
   What cannot be read is said in the notes instead of being left out in silence. */
import { extname, posix } from 'node:path';
import { all, child, first, Unreadable, unzip, words, xml, type Tag } from './zip.ts';

export interface Reading { text: string; pictures: { name: string; bytes: Buffer }[]; /** What a person has to look at in the file itself. */ notes: string[] }
export const OFFICE = ['.docx', '.xlsx', '.pptx'];
const VIEWABLE = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];

interface Link { target: string; type: string; outside: boolean }
class File {
  readonly notes = new Set<string>();
  readonly pictures = new Map<string, Buffer>();
  private readonly parts: Map<string, () => Buffer>;
  /** The name of every picture by its place in the file: one picture may be on many pages, and two may have the same name. */
  private readonly seen = new Map<string, string>();
  constructor(bytes: Buffer) { this.parts = unzip(bytes); }
  has(name: string) { return this.parts.has(name); }
  read(name: string): Tag { const part = this.parts.get(name); return part ? xml(part().toString('utf8').replace(/^\uFEFF/, '')) : { name: '', attrs: {}, kids: [] }; }
  /** Where the numbers rId1, rId2... of a part point to. */
  links(name: string): Map<string, Link> {
    const folder = posix.dirname(name);
    return new Map(all(this.read(`${folder}/_rels/${posix.basename(name)}.rels`), 'Relationship').map(r => [r.attrs.Id ?? '', { target: posix.normalize(posix.join(r.attrs.Target?.startsWith('/') ? '' : folder, r.attrs.Target ?? '')).replace(/^\//, ''), type: posix.basename(r.attrs.Type ?? ''), outside: r.attrs.TargetMode === 'External' }]));
  }
  picture(link: Link | undefined): string {
    if (!link) return '';
    if (link.outside) { this.notes.add('Có hình nằm trên mạng, không nằm trong file. Raijin không tải hình đó.'); return '[Hình trên mạng, chưa xem được]'; }
    const part = this.parts.get(link.target), old = this.seen.get(link.target), plain = posix.basename(link.target).replace(/[^\w.-]/g, '_');
    if (!part) return '';
    if (old) return `[Hình: ${old}]`;
    let name = plain; for (let n = this.pictures.size + 1; this.pictures.has(name); n++) name = `${n}-${plain}`;
    if (!VIEWABLE.includes(extname(name).toLowerCase())) { this.notes.add(`Hình ${name} thuộc loại không xem được ở đây. Hãy lưu file thành PDF rồi đưa lại để xem hình này.`); return `[Hình ${name}, chưa xem được]`; }
    this.pictures.set(name, part()); this.seen.set(link.target, name);
    return `[Hình: ${name}]`;
  }
  /** Charts and diagrams are drawn by Office, so there is no picture of them in the file. */
  drawn(links: Map<string, Link>): string[] {
    const lines: string[] = [];
    for (const l of links.values()) {
      if (l.type === 'chart') this.notes.add('Có biểu đồ. Hãy lưu file thành PDF rồi đưa lại để xem biểu đồ.');
      if (l.type === 'diagramData') { this.notes.add('Có sơ đồ SmartArt, chỉ lấy được chữ, không biết cách sắp xếp.'); lines.push(...all(this.read(l.target), 'a:p').map(words).filter(Boolean).map(t => `- ${t}`)); }
    }
    return lines;
  }
}

/** Joins pieces with the same look, then marks them: answers in worksheets are often bold, underlined or coloured. */
function styled(runs: { text: string; bold: boolean; under: boolean; marked: boolean }[]): string {
  const joined: typeof runs = [];
  for (const r of runs) { const last = joined.at(-1); if (last && last.bold === r.bold && last.under === r.under && last.marked === r.marked) last.text += r.text; else joined.push({ ...r }); }
  return joined.map(r => {
    const core = r.text.trim(), at = r.text.indexOf(core), before = r.text.slice(0, at), after = r.text.slice(at + core.length);
    if (!core) return r.text;
    let t = core; if (r.under) t = `<u>${t}</u>`; if (r.marked) t = `<mark>${t}</mark>`; if (r.bold) t = `**${t}**`;
    return before + t + after;
  }).join('');
}
const inCell = (text: string) => text.trim().replace(/\|/g, '\\|').replace(/\n+/g, '<br>');
const table = (rows: string[][]): string => {
  const width = Math.max(0, ...rows.map(r => r.length)); if (!width) return '';
  const line = (r: string[]) => `| ${Array.from({ length: width }, (_, i) => inCell(r[i] ?? '')).join(' | ')} |`;
  return [line(rows[0]!), `|${' --- |'.repeat(width)}`, ...rows.slice(1).map(line)].join('\n');
};
const on = (tag: Tag | undefined) => !!tag && !['0', 'false', 'none', 'off'].includes(tag.attrs['w:val'] ?? '');
const isColour = (c: string | undefined) => !!c && !/^(auto|0{6}|[0-3][0-9a-f][0-3][0-9a-f][0-3][0-9a-f])$/i.test(c);

/* ---------- Word ---------- */
function word(file: File): string {
  const story = (part: string): string => {
    const links = file.links(part), root = file.read(part);
    const paragraph = (p: Tag): string => {
      const props = child(p, 'w:pPr'), boxes: string[] = [], runs: Parameters<typeof styled>[0] = [];
      const walk = (tag: Tag, look: { bold: boolean; under: boolean; marked: boolean }) => {
        for (const k of tag.kids) {
          if (typeof k === 'string') continue;
          const put = (text: string) => { if (text) runs.push({ text, ...look }); };
          switch (k.name) {
            case 'w:pPr': case 'w:rPr': case 'w:del': case 'w:moveFrom': case 'mc:Fallback': case 'w:instrText': break; // Fallback repeats what was read before it
            case 'w:r': {
              const r = child(k, 'w:rPr');
              if (r && on(child(r, 'w:vanish'))) { if (words(k).trim()) file.notes.add('Có chữ ẩn trong file, đã bỏ qua.'); break; }
              const under = r && child(r, 'w:u');
              walk(k, { bold: !!r && on(child(r, 'w:b')), under: !!under && on(under), marked: !!r && (isColour(child(r, 'w:color')?.attrs['w:val']) || on(child(r, 'w:highlight'))) }); break;
            }
            case 'w:t': put(words(k)); break;
            case 'w:tab': put('\t'); break;
            case 'w:br': case 'w:cr': put('\n'); break;
            case 'w:noBreakHyphen': put('-'); break;
            case 'w:sym': file.notes.add('Có ký hiệu đặc biệt không đọc được, ghi là [?].'); put('[?]'); break;
            case 'a:blip': put(file.picture(links.get(k.attrs['r:embed'] ?? k.attrs['r:link'] ?? ''))); break;
            case 'v:imagedata': put(file.picture(links.get(k.attrs['r:id'] ?? ''))); break;
            case 'w:txbxContent': boxes.push(blocks(k)); break;
            case 'm:oMath': put(maths(k)); break;
            default: walk(k, look);
          }
        }
      };
      walk(p, { bold: false, under: false, marked: false });
      const text = styled(runs), level = /^Heading(\d)$/.exec(props && child(props, 'w:pStyle')?.attrs['w:val'] || '')?.[1];
      const line = level ? `${'#'.repeat(Number(level) + 1)} ${text.replaceAll('**', '')}` : props && child(props, 'w:numPr') && text.trim() ? `- ${text}` : text;
      return [line, ...boxes.map(b => `[Khung chữ]\n${b}`)].filter(t => t.trim()).join('\n');
    };
    const rows = (t: Tag): string[][] => all(t, 'w:tr').map(row => all(row, 'w:tc').flatMap(cell => {
      const props = child(cell, 'w:tcPr'), merge = props && child(props, 'w:vMerge'), span = Number(props && child(props, 'w:gridSpan')?.attrs['w:val']) || 1;
      return [merge && merge.attrs['w:val'] !== 'restart' ? '' : blocks(cell), ...Array<string>(Math.min(span, 64) - 1).fill('')];
    }));
    const blocks = (tag: Tag): string => tag.kids.flatMap(k => {
      if (typeof k === 'string' || ['w:del', 'mc:Fallback', 'w:sectPr', 'w:tcPr'].includes(k.name)) return [];
      return [k.name === 'w:p' ? paragraph(k) : k.name === 'w:tbl' ? table(rows(k)) : blocks(k)];
    }).filter(t => t.trim()).join('\n\n');
    return [blocks(root), ...file.drawn(links)].filter(Boolean).join('\n\n');
  };
  const main = 'word/document.xml';
  if (!file.has(main)) throw new Unreadable('File này không phải tài liệu Word.');
  const heads = [...new Set([...file.links(main).values()].filter(l => l.type === 'header' || l.type === 'footer').map(l => story(l.target)).filter(Boolean))];
  const foot = [...file.links(main).values()].filter(l => l.type === 'footnotes' || l.type === 'endnotes').map(l => story(l.target)).filter(Boolean);
  return [story(main), ...heads.map(h => `## Đầu trang hoặc chân trang\n\n${h}`), ...foot.map(f => `## Chú thích\n\n${f}`)].join('\n\n');
}
/** Fractions and powers keep their meaning in one line: (3)/(4), x^2. */
function maths(tag: Tag): string {
  return tag.kids.map(k => {
    if (typeof k === 'string') return '';
    const part = (name: string) => { const p = child(k, name); return p ? maths(p) : ''; };
    switch (k.name) {
      case 'm:t': return words(k);
      case 'm:f': return `(${part('m:num')})/(${part('m:den')})`;
      case 'm:sSup': return `${part('m:e')}^${part('m:sup')}`;
      case 'm:sSub': return `${part('m:e')}_${part('m:sub')}`;
      case 'm:rad': return `√(${part('m:e')})`;
      default: return maths(k);
    }
  }).join('');
}

/* ---------- Excel ---------- */
const MAX_ROWS = 2000;
const DATES = new Set([14, 15, 16, 17, 18, 19, 20, 21, 22, 45, 46, 47]);
const column = (ref: string) => [...ref.replace(/\d+/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
const letters = (n: number): string => (n < 26 ? '' : letters(Math.floor(n / 26) - 1)) + String.fromCharCode(65 + n % 26);
function excel(file: File): string {
  const book = 'xl/workbook.xml';
  if (!file.has(book)) throw new Unreadable('File này không phải bảng tính Excel.');
  const root = file.read(book), links = file.links(book);
  /* A cell may hold several pieces of text; rPh is only the way to say it in Japanese. */
  const joined = (tag: Tag): string => tag.kids.map(k => (typeof k === 'string' || k.name === 'rPh' ? '' : k.name === 't' ? words(k) : joined(k))).join('');
  const shared = all(file.read('xl/sharedStrings.xml'), 'si').map(joined), styles = file.read('xl/styles.xml');
  const custom = new Map(all(styles, 'numFmt').map(f => [Number(f.attrs.numFmtId), (f.attrs.formatCode ?? '').slice(0, 300).replace(/"[^"]*"|\[[^\]]*\]|\\./g, '')]));
  const xfs = first(styles, 'cellXfs'), isDate = (xfs ? all(xfs, 'xf') : []).map(x => { const id = Number(x.attrs.numFmtId); return DATES.has(id) || /[dmyhs]/i.test(custom.get(id) ?? ''); });
  const shift = ['1', 'true'].includes(first(root, 'workbookPr')?.attrs.date1904 ?? '') ? 1462 : 0;
  const value = (c: Tag): string => {
    const v = child(c, 'v'), text = v ? words(v) : '';
    switch (c.attrs.t) {
      case 's': return shared[Number(text)] ?? '';
      case 'inlineStr': return joined(c);
      case 'b': return text === '1' ? 'ĐÚNG' : 'SAI';
      case 'e': file.notes.add('Có ô bị lỗi công thức.'); return `[lỗi ${text}]`;
      case 'str': case 'd': return text;
    }
    if (text === '' || !Number.isFinite(Number(text))) return text;
    if (!isDate[Number(c.attrs.s ?? 0)] || Number(text) < 0 || Number(text) >= 2_958_466) return String(Number(Number(text).toPrecision(15))); // Excel knows no day after the year 9999
    file.notes.add('Có ô kiểu ngày tháng. Excel hay tự đổi phân số như 3/4 thành ngày, hãy hỏi lại người đưa file.');
    return `[ngày ${new Date(Math.round((Number(text) + shift - 25569) * 86_400_000)).toISOString().replace(/T00:00:00.*|\.000Z/, '').replace('T', ' ')}]`;
  };
  return all(root, 'sheet').map(s => {
    const name = s.attrs.name ?? '', link = links.get(s.attrs['r:id'] ?? '');
    if (s.attrs.state === 'hidden' || s.attrs.state === 'veryHidden') { file.notes.add(`Trang tính "${name}" đang ẩn, đã bỏ qua.`); return ''; }
    if (link?.type !== 'worksheet') return '';
    const rows: string[][] = [['']], found = all(file.read(link.target), 'row');
    if (found.length > MAX_ROWS) file.notes.add(`Trang tính "${name}" có ${found.length} dòng, chỉ đọc ${MAX_ROWS} dòng đầu.`);
    for (const row of found.slice(0, MAX_ROWS)) {
      const line = [row.attrs.r ?? ''];
      for (const c of all(row, 'c')) { const at = c.attrs.r ? column(c.attrs.r) : line.length - 1; if (at >= 0 && at < 200) { while (line.length <= at + 1) line.push(''); line[at + 1] = value(c); } }
      if (line.slice(1).some(Boolean)) rows.push(line);
    }
    const width = Math.max(1, ...rows.map(r => r.findLastIndex(Boolean) + 1)); rows[0] = ['', ...Array.from({ length: width - 1 }, (_, i) => letters(i))];
    const drawings = [...file.links(link.target).values()].filter(l => l.type === 'drawing').flatMap(l => {
      const inside = file.links(l.target);
      return [...all(file.read(l.target), 'xdr:twoCellAnchor'), ...all(file.read(l.target), 'xdr:oneCellAnchor')].flatMap(a => {
        const from = first(a, 'xdr:from'), cell = from ? `${letters(Number(words(first(from, 'xdr:col')!)))}${Number(words(first(from, 'xdr:row')!)) + 1}` : '';
        return [...all(a, 'a:blip').map(b => file.picture(inside.get(b.attrs['r:embed'] ?? ''))), all(a, 'a:t').map(words).join('')].filter(Boolean).map(t => `- Ở ô ${cell}: ${t}`);
      }).concat(file.drawn(inside));
    });
    return [`## Trang tính: ${name}`, rows.length > 1 ? table(rows.map(r => r.slice(0, width))) : '(không có dữ liệu)', drawings.join('\n')].filter(Boolean).join('\n\n');
  }).filter(Boolean).join('\n\n');
}

/* ---------- PowerPoint ---------- */
function slides(file: File): string {
  const deck = 'ppt/presentation.xml';
  if (!file.has(deck)) throw new Unreadable('File này không phải bài trình chiếu PowerPoint.');
  const links = file.links(deck);
  const lines = (tag: Tag, own: Map<string, Link>): string[] => tag.kids.flatMap(k => {
    if (typeof k === 'string' || k.name === 'mc:Fallback') return [];
    if (k.name === 'a:p') {
      const runs = k.kids.flatMap(r => (typeof r === 'string' ? [] : r.name === 'a:br' ? [{ text: '\n', bold: false, under: false, marked: false }] : r.name === 'a:r' || r.name === 'a:fld' ? [r].map(x => {
        const p = child(x, 'a:rPr'), fill = p && child(p, 'a:solidFill');
        return { text: words(child(x, 'a:t') ?? { name: '', attrs: {}, kids: [] }), bold: p?.attrs.b === '1', under: !!p?.attrs.u && p.attrs.u !== 'none', marked: isColour(fill && child(fill, 'a:srgbClr')?.attrs.val) || !!(p && child(p, 'a:highlight')) };
      }) : [{ text: maths(r), bold: false, under: false, marked: false }]));
      return [styled(runs)];
    }
    if (k.name === 'a:tbl') return [table(all(k, 'a:tr').map(r => all(r, 'a:tc').map(c => lines(c, own).join('\n'))))];
    if (k.name === 'a:blip') return [file.picture(own.get(k.attrs['r:embed'] ?? ''))];
    return lines(k, own);
  }).filter(t => t.trim());
  return all(file.read(deck), 'p:sldId').map((s, i) => {
    const link = links.get(s.attrs['r:id'] ?? ''); if (!link) return '';
    const own = file.links(link.target), root = file.read(link.target);
    if (first(root, 'p:sld')?.attrs.show === '0') { file.notes.add(`Trang ${i + 1} đang ẩn, đã bỏ qua.`); return ''; }
    const spoken = [...own.values()].filter(l => l.type === 'notesSlide').flatMap(l => all(file.read(l.target), 'p:sp').filter(sp => first(sp, 'p:ph')?.attrs.type === 'body').flatMap(sp => lines(sp, own)));
    return [`## Trang ${i + 1}`, ...lines(root, own), ...file.drawn(own), ...(spoken.length ? [`Ghi chú của người nói: ${spoken.join(' ')}`] : [])].join('\n\n');
  }).filter(Boolean).join('\n\n');
}

export function readOffice(bytes: Buffer, name: string): Reading {
  /* Old files and files with a password start with the same eight bytes. */
  if (bytes.length > 8 && bytes.readUInt32BE(0) === 0xd0cf11e0) throw new Unreadable('File này là định dạng cũ hoặc đang đặt mật khẩu. Bạn mở bằng Office, bỏ mật khẩu rồi lưu thành .docx, .xlsx, .pptx hoặc PDF.');
  const file = new File(bytes), kind = extname(name).toLowerCase(), text = kind === '.docx' ? word(file) : kind === '.xlsx' ? excel(file) : slides(file);
  if (!text.trim()) file.notes.add('Không thấy chữ nào trong file.');
  return { text: text.trim(), pictures: [...file.pictures].map(([n, b]) => ({ name: n, bytes: b })), notes: [...file.notes] };
}
