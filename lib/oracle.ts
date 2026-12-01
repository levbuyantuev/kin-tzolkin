// Оракул пятой силы, волны и текст задачи года.
//
// Правила Dreamspell (проверены на эталонных значениях):
//   поддержка  — та же печать 19 − s с тем же тоном;
//   гид        — та же печать со смещением по тону, цвет сохраняется;
//   испытание  — печать s + 10, тон тот же (это кин + 130);
//   скрытое    — печать 21 − s и тон 14 − t (это кин 261 − k).
// Здесь же собирается текст года из печати и тона: 20 × 13 комбинаций,
// поэтому отдельные описания для каждого года не нужны.

import sealsJson from "../data/seals.json";
import tonesJson from "../data/tones.json";
import { kinOnDate, normKin } from "./kin";

export type SealColor = "red" | "white" | "blue" | "yellow";

export interface Seal {
  name: string;
  color: SealColor;
  theme: string;
  keywords: string[];
  short: string;
  strength: string;
  inLife: {
    work: string;
    relations: string;
    money: string;
  };
  shadow: string;
  question: string;
}

export interface Tone {
  name: string;
  task: string;
  shadow: string;
  tip: string;
}

const SEALS = sealsJson as unknown as Record<string, Seal>;
const TONES = tonesJson as unknown as Record<string, Tone>;

const SEAL_COUNT = 20;
const TONE_COUNT = 13;
const WAVE = TONE_COUNT;

function assertDataSet(size: number, actual: number, file: string) {
  if (actual !== size) {
    throw new Error(`В ${file} должно быть ${size} записей, найдено ${actual}`);
  }
}

assertDataSet(SEAL_COUNT, Object.keys(SEALS).length, "data/seals.json");
assertDataSet(TONE_COUNT, Object.keys(TONES).length, "data/tones.json");

/** Номер печати (1..20) для кина. */
export const sealNumberOf = (kin: number) =>
  ((normKin(kin) - 1) % SEAL_COUNT) + 1;

/** Номер тона (1..13) для кина. */
export const toneNumberOf = (kin: number) => ((normKin(kin) - 1) % WAVE) + 1;

export const sealByNumber = (n: number): Seal => {
  const seal = SEALS[String(n)];
  if (!seal) throw new Error(`Нет печати с номером ${n}`);
  return seal;
};

export const toneByNumber = (n: number): Tone => {
  const tone = TONES[String(n)];
  if (!tone) throw new Error(`Нет тона с номером ${n}`);
  return tone;
};

export interface KinInfo {
  kin: number;
  sealNumber: number;
  toneNumber: number;
  seal: Seal;
  tone: Tone;
}

export function kinInfo(kin: number): KinInfo {
  const k = normKin(kin);
  const sealNumber = sealNumberOf(k);
  const toneNumber = toneNumberOf(k);
  return {
    kin: k,
    sealNumber,
    toneNumber,
    seal: sealByNumber(sealNumber),
    tone: toneByNumber(toneNumber),
  };
}

// Приводит число к диапазону 1..m, корректно обрабатывая отрицательные значения.
const wrap = (n: number, m: number) => (((n - 1 + m) % m) + m) % m + 1;

// Единственный кин с такой печатью и таким тоном.
function findKin(seal: number, tone: number): number {
  for (let k = seal; k <= 260; k += SEAL_COUNT) {
    if (toneNumberOf(k) === tone) return k;
  }
  throw new Error(`Нет кина для печати ${seal} и тона ${tone}`);
}

// Смещение печати для гида: гид всегда того же цвета, что и печать судьбы.
const GUIDE_SHIFT: Record<number, number> = {
  1: 0,
  6: 0,
  11: 0,
  2: 12,
  7: 12,
  12: 12,
  3: 4,
  8: 4,
  13: 4,
  4: 16,
  9: 16,
  5: 8,
  10: 8,
};

export interface Oracle {
  destiny: KinInfo;
  support: KinInfo;
  guide: KinInfo;
  challenge: KinInfo;
  hidden: KinInfo;
}

export function oracle(kin: number): Oracle {
  const k = normKin(kin);
  const s = sealNumberOf(k);
  const t = toneNumberOf(k);

  return {
    destiny: kinInfo(k),
    support: kinInfo(findKin(wrap(19 - s, SEAL_COUNT), t)),
    guide: kinInfo(findKin(wrap(s + GUIDE_SHIFT[t], SEAL_COUNT), t)),
    challenge: kinInfo(findKin(wrap(s + 10, SEAL_COUNT), t)),
    hidden: kinInfo(findKin(wrap(21 - s, SEAL_COUNT), wrap(14 - t, WAVE))),
  };
}

export const waveNumber = (kin: number) =>
  Math.floor((normKin(kin) - 1) / WAVE) + 1;

export const waveDay = (kin: number) => ((normKin(kin) - 1) % WAVE) + 1;

export function waveRange(kin: number): [number, number] {
  const n = waveNumber(kin);
  return [(n - 1) * WAVE + 1, n * WAVE];
}

export interface Wave {
  number: number;
  startKin: number;
  endKin: number;
  /** Печать первого кина волны — по ней волна и называется. */
  seal: Seal;
  /** День волны (1..13), на который приходится переданный кин. */
  day: number;
}

export function waveOf(kin: number): Wave {
  const k = normKin(kin);
  const [startKin, endKin] = waveRange(k);
  return {
    number: waveNumber(k),
    startKin,
    endKin,
    seal: kinInfo(startKin).seal,
    day: waveDay(k),
  };
}

/** Кины волны по порядку — для полосы из 13 делений. */
export const waveKins = (kin: number): number[] => {
  const [startKin] = waveRange(kin);
  return Array.from({ length: WAVE }, (_, i) => startKin + i);
};

export interface CurrentWave {
  wave: Wave;
  todayKin: KinInfo;
}

export function currentWave(today: Date = new Date()): CurrentWave {
  const kin = kinOnDate(today);
  return { wave: waveOf(kin), todayKin: kinInfo(kin) };
}

const withPeriod = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

export interface YearText {
  headline: string;
  task: string;
  area: string;
  advice: string;
  warning: string;
  question: string;
}

/** Текст задачи года собирается из тона (задача) и печати (сфера). */
export function yearText(seal: Seal, tone: Tone): YearText {
  return {
    headline: `Год «${seal.name}» · ${tone.name} тон`,
    task: withPeriod(tone.task),
    area: `Сфера года: ${seal.keywords.join(", ")}.`,
    advice: withPeriod(tone.tip),
    warning: `Риск года: ${withPeriod(tone.shadow)} ${withPeriod(seal.shadow)}`,
    question: seal.question,
  };
}
