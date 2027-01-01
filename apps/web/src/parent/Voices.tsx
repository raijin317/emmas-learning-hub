/* How fast the lessons are read to each child. The voice is the same for everybody: it was recorded beforehand. */
import { useEffect, useRef, useState } from 'react';
import { call } from '../api.ts';
import { Art } from '../art/index.js';
import { NO_CHOICE, say, setMuted, speakFor, stop, useAudible, useMuted, useVoiceName, type VoiceChoice } from '../learn/voice.ts';
import { Icon, Pic, Svg } from '../Svg.tsx';
import { explain } from './data.ts';
import { SAMPLES } from './samples.ts';
import { KidPicker, useFamily } from './ui.tsx';

const SPEEDS = [[0.7, 'Chậm', 'Bé mới tập đọc', 'turtle'], [0.9, 'Vừa', 'Phù hợp với đa số bé', 'duck'], [1.1, 'Nhanh', 'Bé đã đọc trôi chảy', 'rabbit']] as const;
const VI = 'vi-VN', LAST = SAMPLES.at(-1)![0];

export function Voices() {
  const { kids, refresh, toast } = useFamily(), [id, setId] = useState(kids[0]?.id ?? ''), [message, setMessage] = useState(''), waiting = useRef(new Map<string, { name: string; body: object }>()), sending = useRef(false), muted = useMuted(), kid = kids.find(k => k.id === id) ?? kids[0], [mine, setMine] = useState<Record<string, VoiceChoice>>({}); // chosen here, not saved yet
  const choice = (kid && mine[kid.id]) ?? kid?.voice ?? NO_CHOICE, voice = useVoiceName(), audible = useAudible(SAMPLES.map(([text]) => text), VI);
  useEffect(() => { speakFor(choice); }, [choice]);
  useEffect(() => () => { stop(); speakFor(NO_CHOICE); }, []);
  if (!kid) return null;
  const save = (rate: number) => {
    const next = { rate }; setMine(all => ({ ...all, [kid.id]: next })); speakFor(next); void say(LAST, { lang: VI });
    waiting.current.set(kid.id, { name: kid.name, body: { rate, platform: 'other', voices: { [VI]: null } } }); // the server keeps a speed next to a voice
    void push();
  };
  /* A parent tries several speeds quickly. They are sent one after another, so the last choice of every child is the one that stays. */
  const push = async () => {
    if (sending.current) return;
    sending.current = true; setMessage('');
    for (const queue = waiting.current; queue.size;) {
      const [child, { name, body }] = queue.entries().next().value!; queue.delete(child);
      const r = await call('PUT', `/parent/students/${child}/voice`, body); if (queue.has(child)) continue;
      await refresh(); if (queue.has(child)) continue;
      setMine(all => Object.fromEntries(Object.entries(all).filter(([id]) => id !== child))); if (r.ok) toast(`Đã lưu tốc độ đọc của ${name}`); else setMessage(`Chưa lưu được tốc độ đọc của ${name}. ${explain(r)}`);
    }
    sending.current = false;
  };
  return (
    <section className="voices" aria-label="Giọng đọc">
      <div className="head"><h2>Tốc độ đọc của từng bé</h2>{kids.length > 1 && <KidPicker kids={kids} chosen={kid.id} onPick={next => { stop(); setId(next); }} />}</div>
      <p className="lead">Chọn tốc độ đọc riêng cho {kid.name}. Giọng và tốc độ giống nhau trên mọi máy.</p>
      {muted && <p className="warn"><Icon name="mute" /><span>Trang web đang tắt tiếng trên máy này. <button className="p-btn small" type="button" onClick={() => setMuted(false)}>Bật tiếng</button></span></p>}
      <p className="error" role="alert">{message}</p>
      <section className="p-card"><h3 className="plain">Tốc độ đọc</h3><div className="speeds" role="group" aria-label="Tốc độ đọc">{SPEEDS.map(([rate, name, note, picture]) => <button key={rate} type="button" aria-pressed={choice.rate === rate} onClick={() => save(rate)}><Svg className="speed-pic" draw={Art.pic(picture)} /><b>{name}</b><small>{note}</small></button>)}</div></section>
      <section className="p-card"><h3 className="plain">Nghe thử</h3>
        {audible.length > 0
          ? <><p className="lead">Giọng {voice}. Câu nào chưa có bản đọc thì website im lặng, chữ vẫn được tô sáng.</p><div className="samples">{SAMPLES.filter(([text]) => audible.includes(text)).map(([text, picture]) => <button key={text} className="sample" type="button" onClick={() => void say(text, { lang: VI })}><Pic name={picture} className="sample-pic" /><span>{text}</span><Icon name="sound" /></button>)}</div></>
          : <p className="warn"><Icon name="mute" /><span>Website chưa có bản đọc nào. {kid.name} vẫn học được: chữ được tô sáng thay cho tiếng đọc.</span></p>}
      </section>
    </section>
  );
}
