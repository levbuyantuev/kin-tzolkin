// Расчёт по системе Dreamspell (Цолькин).
//
// Опорная дата: 26 июля 1987 = кин 34. Дни 29 февраля исключаются из счёта
// (в Dreamspell это «0.0 Hunab Ku», день вне 260-дневного цикла).
//
// Оракул пятой силы рассчитан по правилам Dreamspell:
//   аналог (поддержка)  — тот же тон, печать (17 − s) mod 20;
//   гид                 — тот же тон, печать s + смещение по тону;
//   антипод (испытание) — кин + 130;
//   оккульт (скрытое)   — 261 − кин.
// Формулы сверены с эталонными значениями: кин 1 → аналог 118, антипод 131,
// оккульт 260; кин 81 → аналог 198, антипод 211, оккульт 180.

import { SEALS, TONES, type Seal, type SealColor, type Tone } from "./content";

export { SEALS, TONES };
export type { Seal, SealColor, Tone };

const REF_MS = Date.UTC(1987, 6, 26);
const REF_KIN = 34;
const DAY_MS = 86_400_000;
const CYCLE = 260;
const WAVE = 13;
const SEAL_COUNT = 20;

function isLeapYear(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

// Количество 29 февраля строго между двумя моментами: эти дни не входят в счёт.
function leapDaysBetween(aMs: number, bMs: number): number {
  const lo = Math.min(aMs, bMs);
  const hi = Math.max(aMs, bMs);
  let n = 0;
  for (
    let y = new Date(lo).getUTCFullYear();
    y <= new Date(hi).getUTCFullYear();
    y++
  ) {
    if (!isLeapYear(y)) continue;
    const feb29 = Date.UTC(y, 1, 29);
    if (feb29 > lo && feb29 <= hi) n++;
  }
  return n;
}

function normalizeMonthDay(m: number, d: number): [number, number] {
  return m === 2 && d === 29 ? [2, 28] : [m, d];
}

export function kinOf(y: number, m: number, d: number): number {
  const [nm, nd] = normalizeMonthDay(m, d);
  const t = Date.UTC(y, nm - 1, nd);
  let days = Math.round((t - REF_MS) / DAY_MS);
  const leaps = leapDaysBetween(REF_MS, t);
  days -= t >= REF_MS ? leaps : -leaps;
  return ((((REF_KIN - 1 + days) % CYCLE) + CYCLE) % CYCLE) + 1;
}

export function kinOnDate(date: Date): number {
  return kinOf(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

function normKin(kin: number): number {
  return ((((kin - 1) % CYCLE) + CYCLE) % CYCLE) + 1;
}

// Единственный кин с данной печатью (0..19) и тоном (1..13).
function kinFromSealTone(sealIndex: number, tone: number): number {
  for (let k = sealIndex + 1; k <= CYCLE; k += SEAL_COUNT) {
    if ((k - 1) % WAVE === tone - 1) return k;
  }
  throw new Error(`Нет кина для печати ${sealIndex} и тона ${tone}`);
}

export interface KinInfo {
  kin: number;
  sealIndex: number;
  toneIndex: number;
  seal: Seal;
  tone: Tone;
  color: SealColor;
}

export function infoOf(kin: number): KinInfo {
  const k = normKin(kin);
  const sealIndex = (k - 1) % SEAL_COUNT;
  const toneIndex = (k - 1) % WAVE;
  const seal = SEALS[sealIndex];
  return {
    kin: k,
    sealIndex,
    toneIndex,
    seal,
    tone: TONES[toneIndex],
    color: seal.color,
  };
}

export interface Oracle {
  destiny: KinInfo;
  analog: KinInfo;
  guide: KinInfo;
  antipode: KinInfo;
  occult: KinInfo;
}

// Смещение печати для гида по (тон − 1) mod 5: 0, 12, 4, −4, 8.
const GUIDE_OFFSET = [0, 12, 4, 16, 8];

export function oracleOf(kin: number): Oracle {
  const k = normKin(kin);
  const sealIndex = (k - 1) % SEAL_COUNT;
  const tone = ((k - 1) % WAVE) + 1;

  const analogSeal = (((17 - sealIndex) % SEAL_COUNT) + SEAL_COUNT) % SEAL_COUNT;
  const guideSeal =
    (((sealIndex + GUIDE_OFFSET[(tone - 1) % 5]) % SEAL_COUNT) + SEAL_COUNT) %
    SEAL_COUNT;

  return {
    destiny: infoOf(k),
    analog: infoOf(kinFromSealTone(analogSeal, tone)),
    guide: infoOf(kinFromSealTone(guideSeal, tone)),
    antipode: infoOf(normKin(k + 130)),
    occult: infoOf(normKin(261 - k)),
  };
}

export interface Wave {
  number: number;
  sealIndex: number;
  seal: Seal;
  startKin: number;
  endKin: number;
}

export function waveOf(kin: number): Wave {
  const k = normKin(kin);
  const number = Math.ceil(k / WAVE);
  const sealIndex = ((number - 1) * WAVE) % SEAL_COUNT;
  return {
    number,
    sealIndex,
    seal: SEALS[sealIndex],
    startKin: (number - 1) * WAVE + 1,
    endKin: number * WAVE,
  };
}

export interface CurrentWave {
  wave: Wave;
  todayKin: KinInfo;
  dayInWave: number;
}

export function currentWave(today: Date = new Date()): CurrentWave {
  const kin = kinOnDate(today);
  return {
    wave: waveOf(kin),
    todayKin: infoOf(kin),
    dayInWave: ((kin - 1) % WAVE) + 1,
  };
}

export interface PersonalYear {
  startYear: number;
  endYear: number;
  startDate: Date;
  endDate: Date;
  kin: number;
  isLeapBirth: boolean;
}

// Личный год идёт от дня рождения до следующего. Кин года — кин дня рождения
// в начале текущего личного года. За 52 года кин возвращается к исходному.
export function currentPersonalYear(
  birthY: number,
  birthM: number,
  birthD: number,
  today: Date = new Date(),
): PersonalYear {
  const isLeapBirth = birthM === 2 && birthD === 29;
  // Для рождённых 29 февраля в невисокосный год день рождения «наблюдается» 28-го.
  const dayIn = (year: number) =>
    isLeapBirth && !isLeapYear(year) ? 28 : birthD;

  const ty = today.getFullYear();
  const thisYearStart = new Date(ty, birthM - 1, dayIn(ty));
  const startYear = today >= thisYearStart ? ty : ty - 1;
  const endYear = startYear + 1;

  const [anchorM, anchorD] = normalizeMonthDay(birthM, birthD);

  return {
    startYear,
    endYear,
    startDate: new Date(startYear, birthM - 1, dayIn(startYear)),
    endDate: new Date(endYear, birthM - 1, dayIn(endYear)),
    kin: kinOf(startYear, anchorM, anchorD),
    isLeapBirth,
  };
}

export function formatDateRu(d: Date): string {
  return d.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}