// Narration timing, produced by `npm run voice -- <slug>` into videos/<slug>/timing.json.

export type Word = {
  text: string;
  /** index of the script line (caption line) this word belongs to */
  line: number;
  /** seconds from the start of the narration */
  start: number;
  end: number;
  /** marked with *asterisks* in script.txt -> bold accent caption */
  key: boolean;
};

/** a chapter of a long video: its title, and its first script line */
export type Chapter = { title: string; line: number };

export type Timing = {
  duration: number;
  lines: string[];
  words: Word[];
  /** long videos only ("chapter:" lines in the script) */
  chapters?: Chapter[];
  /** dialogue videos only: who says each line ("[Jack] ..." in the script), null = the narrator */
  speakers?: (string | null)[];
};

export const cleanWord = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

export const makeTimeline = (timing: Timing) => {
  const inLine = (line: number) => {
    const ws = timing.words.filter((w) => w.line === line);
    if (!ws.length) throw new Error(`Script has no line ${line} (lines are numbered from 0; there are ${timing.lines.length}).`);
    return ws;
  };
  return {
    timing,
    chapters: timing.chapters ?? [],
    lineCount: timing.lines.length,
    lineStart: (line: number) => inLine(line)[0].start,
    lineEnd: (line: number) => inLine(line).at(-1)!.end,
    /** who says a line (dialogue videos), or null for the narrator */
    speaker: (line: number) => timing.speakers?.[line] ?? null,
    /** every speaker, in order of first line */
    speakers: [...new Set((timing.speakers ?? []).filter((s): s is string => !!s))],
    /** start time of a word in a line; `nth` picks a repeated word (0 = first) */
    word: (text: string, line: number, nth = 0) => {
      const hits = inLine(line).filter((w) => cleanWord(w.text) === cleanWord(text));
      if (!hits[nth]) throw new Error(`Word "${text}" not found in line ${line}: "${timing.lines[line]}"`);
      return hits[nth].start;
    },
  };
};

export type Timeline = ReturnType<typeof makeTimeline>;
