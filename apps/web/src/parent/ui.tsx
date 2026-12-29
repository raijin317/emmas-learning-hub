/* Pieces that every page of the parent area uses. */
import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { call, type Me } from '../api.ts';
import { Pic } from '../Svg.tsx';
import { explain, type Filters, type Kid, type Shelf } from './data.ts';
import type { Report } from './report.ts';

export interface Family { me: Me; kids: Kid[]; shelf: Shelf; /** Id of the child -> report. Only loaded on the pages that show it. */ reports: Record<string, Report> | null; filters: Filters; setFilters: (f: Filters) => void; /** Loads everything again after a change. */ refresh: () => Promise<void>; toast: (text: string) => void; onMe: (me: Me) => void }
const Shared = createContext<Family | null>(null);
export const FamilyProvider = Shared.Provider;
export const useFamily = () => useContext(Shared)!;

/** busy: something is being saved. Closing now would hide how it ended, a new password for example. */
export function Dialog({ title, busy = false, onClose, children }: { title: string; busy?: boolean; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current!; d.showModal(); return () => d.close(); }, []);
  return <dialog ref={box} className="give" aria-label={title} onCancel={e => { if (busy) e.preventDefault(); }} onClose={() => (busy ? box.current?.showModal() : onClose())}><h2>{title}</h2>{children}</dialog>;
}

/** Sends a form once at a time and says what went wrong. */
export function useSend() {
  const [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const send = async <T,>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body: object, then: (answer: T) => void | Promise<void>, otherwise: (error: string) => void = () => {}) => {
    if (busy) return;
    setBusy(true); setMessage('');
    const r = await call<T>(method, `/parent${path}`, body);
    if (r.ok) await then(r); else { setMessage(explain(r)); otherwise(r.error); }
    setBusy(false);
  };
  return { busy, message, setMessage, send };
}
export function Form({ busy, message, submit, children, onSubmit, onClose }: { busy: boolean; message: string; submit: string; children: ReactNode; onSubmit: () => void; onClose?: () => void }) {
  const go = (e: FormEvent) => { e.preventDefault(); onSubmit(); };
  return (
    <form className="p-form" onSubmit={go} noValidate>
      {children}
      <p className="error" role="alert">{message}</p>
      <div className="acts">{onClose && <button className="p-btn small" type="button" disabled={busy} onClick={onClose}>Đóng</button>}<button className="p-btn sun" type="submit" disabled={busy}>{busy ? 'Đang lưu…' : submit}</button></div>
    </form>
  );
}
export function Field({ label, note, ...input }: { label: string; note?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="field">{label}<input {...input} />{note && <small>{note}</small>}</label>;
}

export function KidPicker({ kids, chosen, onPick }: { kids: readonly Kid[]; chosen: string; onPick: (id: string) => void }) {
  return <div className="seg faces" role="group" aria-label="Chọn học sinh">{kids.map(k => <button key={k.id} type="button" aria-pressed={k.id === chosen} onClick={() => onPick(k.id)}><Pic name={k.avatar} className="animal" />{k.name}, {k.age} tuổi</button>)}</div>;
}
