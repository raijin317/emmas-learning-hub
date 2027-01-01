/* What an activity may ask from the screen around it. An activity only shows data; it knows nothing about a certain lesson. */
import { createContext, useContext } from 'react';
import type { Activity, Lesson } from '#content';
import type { Page } from '../trophies.ts';
import type { Spoken } from '../voice.ts';
import type { Words } from '../words.ts';

/** What the child has won. fresh: this lesson was finished for the first time. */
export interface Won { fresh: boolean; cup: Page | null; next: Page; fixed: number }
export interface Play {
  t: Words; ui: 'vi' | 'en'; lang: string; lesson: Lesson; /** No hints and no help. */ test: boolean;
  /** Reads the thing the child just tapped. Praise and hints wait for it, so the last thing is never cut off. Several things are read one after another. */ name(what: Spoken | readonly Spoken[]): Promise<boolean>;
  speak(what: Spoken): Promise<boolean>;
  /** Shows a friendly line; said is what is read, when that is different. */ praise(text: string, said?: string): Promise<boolean>;
  /** quote: the sentence of the passage to read again. said is what is read, when that is different. In a test the text is left out: the child only hears that there is one more try. */ hint(text: string, quote?: string | null, said?: string): void;
  /** True in a test when the last try was used up: the screen shows the answer and calls reveal. */ over(tries: number): boolean;
  /** Says that the answer is shown now, and keeps the question as not solved by the child. */ reveal(item: string): void;
  /** Explains a word. */ note(text: string): void;
  clear(): void;
  /** The child may go on; nothing has to be finished first. */ open(): void;
  /** Done: the button also beats. */ ready(): void;
  miss(item: string): void; solve(item: string): void;
  /** What the big listen button reads, for activities whose task changes. */ task(lines: readonly Spoken[]): void;
  finish(): Won;
}
export const PlayContext = createContext<Play | null>(null);
export const usePlay = (): Play => useContext(PlayContext)!;

export type Of<T extends Activity['type']> = Extract<Activity, { type: T }>;
export type GameOf<T extends Of<'game'>['template']> = Extract<Activity, { template: T }>;
