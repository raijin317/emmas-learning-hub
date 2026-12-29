/* The voice and the speed of each child. A device can only read with its own voices, so the choice is made on the device the child uses. */
import { useEffect, useRef, useState } from 'react';
import { call } from '../api.ts';
import { Art } from '../art/index.js';
import { NO_CHOICE, platform, say, setMuted, speakFor, stop, useMuted, useVoiceNames, type VoiceChoice } from '../learn/voice.ts';
import { Icon, Pic, Svg } from '../Svg.tsx';
import { explain, type Kid } from './data.ts';
import { KidPicker, useFamily } from './ui.tsx';

const SPEEDS = [[0.7, 'Chậm', 'Bé mới tập đọc', 'turtle'], [0.9, 'Vừa', 'Phù hợp với đa số bé', 'duck'], [1.1, 'Nhanh', 'Bé đã đọc trôi chảy', 'rabbit']] as const;
/* Sounds that voices often get wrong, from one syllable to a sentence. The last one is read after every choice. */
const LANGUAGES = [
  { lang: 'vi-VN', title: 'Tiếng Việt', samples: [['bà', 'grandma'], ['đò', 'boat'], ['nhỏ', 'smallfish'], ['nghỉ', 'moon'], ['quả bưởi', 'pomelo'], ['con chuồn chuồn', 'dragonfly'], ['Mưa rơi trên mái nhà, cả nhà ngồi bên bếp lửa.', 'raincloud'], ['Bà và bé đi đò.', 'ferry']] },
  { lang: 'en-US', title: 'Tiếng Anh', samples: [['cow', 'cow'], ['sheep', 'sheep'], ['three ducks', 'duck'], ['Hello, how are you?', 'girl'], ['The hen is in the yard.', 'hen']] },
] as const;
const DEVICE: Record<typeof platform, string> = { windows: 'máy tính Windows', mac: 'máy Mac', ios: 'iPad và iPhone', android: 'máy Android', other: 'loại máy này' };
const HELP: Record<typeof platform, string> = {
  windows: 'Trên Windows, hãy mở trang này bằng Microsoft Edge khi có mạng.', mac: 'Trên máy Mac: vào Cài đặt hệ thống, Trợ năng, Nội dung được đọc để tải thêm giọng.', ios: 'Trên iPad, iPhone: vào Cài đặt, Trợ năng, Nội dung được đọc để tải thêm giọng.',
  android: 'Trên Android điều này vẫn có thể bình thường, bạn cứ bấm nghe thử.', other: 'Hãy thử một trình duyệt khác.',
};
/** "Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)" -> "HoaiMy, giọng tự nhiên" */
const nice = (name: string) => name.replace(/^(Microsoft|Google)\s+/, '').replace(/\s+Online \(Natural\).*$/, ', giọng tự nhiên');

function Language({ kid, choice, title, lang, samples, onPick }: { kid: Kid; choice: VoiceChoice; title: string; lang: string; samples: readonly (readonly [string, string])[]; onPick: (name: string) => void }) {
  const names = useVoiceNames(lang), wanted = choice.voices[platform]?.[lang], gone = wanted !== undefined && !names.includes(wanted);
  return (
    <section className="p-card"><h3 className="plain">{title}</h3>
      {names.length ? <label className="field">Giọng {title}<select value={gone ? '' : wanted ?? ''} onChange={e => onPick(e.target.value)}><option value="">Để máy tự chọn ({nice(names[0]!)})</option>{names.map(n => <option key={n} value={n}>{nice(n)}</option>)}</select></label>
        : <p className="warn"><Icon name="mute" /><span>Trình duyệt này không báo có giọng {title.toLowerCase().replace('việt', 'Việt').replace('anh', 'Anh')}. {HELP[platform]} {kid.name} vẫn học được: chữ được tô sáng thay cho tiếng đọc.</span></p>}
      {gone && names.length > 0 && <p className="warn"><Icon name="mute" /><span>Giọng đã chọn cho {DEVICE[platform]} không có trên máy này, nên máy tự chọn giọng khác.</span></p>}
      <h4>Nghe thử</h4><div className="samples">{samples.map(([text, picture]) => <button key={text} className="sample" type="button" onClick={() => void say(text, { lang })}><Pic name={picture} className="sample-pic" /><span lang={lang.slice(0, 2)}>{text}</span><Icon name="sound" /></button>)}</div>
    </section>
  );
}

export function Voices() {
  const { kids, refresh, toast } = useFamily(), [id, setId] = useState(kids[0]?.id ?? ''), [message, setMessage] = useState(''), waiting = useRef<{ path: string; name: string; body: object } | null>(null), sending = useRef(false), muted = useMuted(), kid = kids.find(k => k.id === id) ?? kids[0], [mine, setMine] = useState<{ kid: string; choice: VoiceChoice } | null>(null);
  const choice = mine && mine.kid === kid?.id ? mine.choice : kid?.voice ?? NO_CHOICE;
  useEffect(() => { speakFor(choice); }, [choice]);
  useEffect(() => () => { stop(); speakFor(NO_CHOICE); }, []);
  if (!kid) return null;
  const save = (rate: number, voices: Record<string, string | null>, lang: string) => {
    const now = { ...choice.voices[platform] }; for (const [l, name] of Object.entries(voices)) if (name) now[l] = name; else delete now[l];
    const next = { rate, voices: { ...choice.voices, [platform]: now } }; setMine({ kid: kid.id, choice: next }); speakFor(next);
    void say(LANGUAGES.find(l => l.lang === lang)!.samples.at(-1)![0], { lang });
    waiting.current = { path: `/parent/students/${kid.id}/voice`, name: kid.name, body: { rate, platform, voices: Object.fromEntries(LANGUAGES.map(l => [l.lang, now[l.lang] ?? null])) } };
    void push();
  };
  /* A parent tries several voices quickly. They are sent one after another, so the last choice is the one that stays. */
  const push = async () => {
    if (sending.current) return;
    sending.current = true; setMessage('');
    for (let next = waiting.current; next; next = waiting.current) {
      waiting.current = null;
      const r = await call('PUT', next.path, next.body); if (waiting.current) continue;
      await refresh(); if (waiting.current) continue;
      setMine(null); if (r.ok) toast(`Đã lưu giọng đọc của ${next.name}`); else setMessage(explain(r));
    }
    sending.current = false;
  };
  return (
    <section className="voices" aria-label="Giọng đọc">
      <div className="head"><h2>Giọng đọc của từng bé</h2>{kids.length > 1 && <KidPicker kids={kids} chosen={kid.id} onPick={next => { stop(); setId(next); setMine(null); }} />}</div>
      <p className="lead">Chọn giọng và tốc độ riêng cho {kid.name}. Mỗi loại máy có giọng khác nhau, nên bạn hãy chọn trên đúng máy con sẽ học. Tốc độ dùng chung cho mọi máy.</p>
      {muted && <p className="warn"><Icon name="mute" /><span>Trang web đang tắt tiếng trên máy này. <button className="p-btn small" type="button" onClick={() => setMuted(false)}>Bật tiếng</button></span></p>}
      <p className="error" role="alert">{message}</p>
      <section className="p-card"><h3 className="plain">Tốc độ đọc</h3><div className="speeds" role="group" aria-label="Tốc độ đọc">{SPEEDS.map(([rate, name, note, picture]) => <button key={rate} type="button" aria-pressed={choice.rate === rate} onClick={() => save(rate, {}, 'vi-VN')}><Svg className="speed-pic" draw={Art.pic(picture)} /><b>{name}</b><small>{note}</small></button>)}</div></section>
      <div className="cols even">{LANGUAGES.map(l => <Language key={l.lang} {...l} kid={kid} choice={choice} onPick={name => save(choice.rate, { [l.lang]: name || null }, l.lang)} />)}</div>
    </section>
  );
}
