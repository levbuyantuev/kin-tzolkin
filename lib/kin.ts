// Расчёт по системе Dreamspell (Цолькин) — только календарная арифметика.
//
// Опорная дата: 26 июля 1987 = кин 34. Дни 29 февраля исключаются из счёта
// (в Dreamspell это «0.0 Hunab Ku», день вне 260-дневного цикла).
//
// Тексты печатей и тонов живут в data/seals.json и data/tones.json,
// оракул и волны — в lib/oracle.ts. Здесь только даты и кины.

const REF_MS = Date.UTC(1987, 6, 26);
const REF_KIN = 34;
const DAY_MS = 86_400_000;
const CYCLE = 260;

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

/** Приводит любой номер кина к диапазону 1..260. */
export function normKin(kin: number): number {
  return ((((kin - 1) % CYCLE) + CYCLE) % CYCLE) + 1;
}

export function kinOf(y: number, m: number, d: number): number {
  const [nm, nd] = normalizeMonthDay(m, d);
  const t = Date.UTC(y, nm - 1, nd);
  let days = Math.round((t - REF_MS) / DAY_MS);
  const leaps = leapDaysBetween(REF_MS, t);
  days -= t >= REF_MS ? leaps : -leaps;
  return normKin(REF_KIN + days);
}

export function kinOnDate(date: Date): number {
  return kinOf(date.getFullYear(), date.getMonth() + 1, date.getDate());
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
