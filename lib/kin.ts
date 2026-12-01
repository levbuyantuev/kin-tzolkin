// Dreamspell (Tzolkin) kin calculation.
//
// Reference date: 26 July 1987 = kin 34 (Harmonic Convergence anchor used by
// the Dreamspell system). Leap days (29 February) are excluded from the count,
// following the Foundation for the Law of Time convention where 29 February is
// treated as "0.0 Hunab Ku" — a day outside the 260-day cycle.

export const SEALS = [
  "Красный Дракон",
  "Белый Ветер",
  "Синяя Ночь",
  "Жёлтое Семя",
  "Красный Змей",
  "Белый Соединитель Миров",
  "Синяя Рука",
  "Жёлтая Звезда",
  "Красная Луна",
  "Белая Собака",
  "Синяя Обезьяна",
  "Жёлтый Человек",
  "Красный Небесный Странник",
  "Белый Маг",
  "Синий Орёл",
  "Жёлтый Воин",
  "Красная Земля",
  "Белое Зеркало",
  "Синяя Буря",
  "Жёлтое Солнце",
] as const;

// Each seal carries a short description of its sphere — where the year's task
// plays out. Sources: Foundation for the Law of Time solar seals.
export const SEAL_TASKS = [
  "рождение и питание нового, быть источником",
  "дух и общение, слушать внутренний голос",
  "изобилие и сновидение, доверять интуиции",
  "целенаправленное цветение, осознанность",
  "жизненная сила и инстинкт, выживание и трансформация",
  "равенство и возможность, отпускать отжившее",
  "завершение и исцеление, познавать через действие",
  "красота и искусство, утончать форму",
  "очищение и поток, универсальная вода",
  "сердце и преданность, любить и быть верным",
  "магия и игра, видеть иллюзию",
  "свободная воля и мудрость, влиять осознанно",
  "исследование пространства, бдительность",
  "вне времени и восприимчивость, быть проводником",
  "видение и ум, создавать из远景",
  "бесстрашие и интеллект, задавать вопросы",
  "навигация и синхроничность, эволюция",
  "бесконечность и отражение, порядок истины",
  "самогенерация и катализ, энергия перемен",
  "просветление и универсальный огонь, жизнь",
] as const;

export const TONES = [
  ["Магнитный", "притягивать цель, определить намерение"],
  ["Лунный", "принять вызов и полярности, не бояться сомнений"],
  ["Электрический", "включиться в служение, активировать связи"],
  ["Самосозданный", "задать форму, измерить и выстроить структуру"],
  ["Обертонный", "собрать силы, взять власть над ресурсами"],
  ["Ритмический", "наладить баланс и равенство, организовать работу"],
  ["Резонансный", "настроиться, вдохновиться, найти канал"],
  ["Галактический", "жить по своим принципам, гармонизировать"],
  ["Солнечный", "двигаться к цели, воплощать намерение"],
  ["Планетарный", "довести до результата, проявить"],
  ["Спектральный", "освободиться, растворить лишнее"],
  ["Кристаллический", "объединять, сотрудничать, посвятить"],
  ["Космический", "завершить, передать опыт, расшириться"],
] as const;

// 26 July 1987 = kin 34 in the Dreamspell count.
const REF_MS = Date.UTC(1987, 6, 26);
const REF_KIN = 34;
const DAY_MS = 86_400_000;
const CYCLE = 260;

function isLeapYear(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

// Count leap days (29 February) strictly between two UTC timestamps.
// 29 February itself is excluded from the Dreamspell count, so each such day
// that falls inside the interval reduces the day delta by one.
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

// For Dreamspell, 29 February collapses to 28 February for kin purposes.
function normalizeMonthDay(y: number, m: number, d: number): [number, number] {
  if (m === 2 && d === 29) return [2, 28];
  return [m, d];
}

export function kinOf(y: number, m: number, d: number): number {
  const [nm, nd] = normalizeMonthDay(y, m, d);
  const t = Date.UTC(y, nm - 1, nd);
  let days = Math.round((t - REF_MS) / DAY_MS);
  // Subtract leap days because they are skipped by Dreamspell.
  const leaps = leapDaysBetween(REF_MS, t);
  days -= t >= REF_MS ? leaps : -leaps;
  return (((REF_KIN - 1 + days) % CYCLE) + CYCLE) % CYCLE + 1;
}

export interface KinDescription {
  kin: number;
  sealIndex: number;
  toneIndex: number;
  sealName: string;
  toneName: string;
  toneTask: string;
  sealTask: string;
}

export function describe(kin: number): KinDescription {
  const sealIndex = (kin - 1) % 20;
  const toneIndex = (kin - 1) % 13;
  return {
    kin,
    sealIndex,
    toneIndex,
    sealName: SEALS[sealIndex],
    toneName: TONES[toneIndex][0],
    toneTask: TONES[toneIndex][1],
    sealTask: SEAL_TASKS[sealIndex],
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

// A Dreamspell personal year runs from one birthday to the next. Within a
// 52-year cycle each birthday advances the kin by 105 positions
// (105 = 365 − 260, with leap days skipped), and after 52 years the original
// kin repeats. We compute the kin directly from the start date of the current
// personal year rather than accumulating 105 per year, which keeps the result
// correct regardless of leap years in between.
export function currentPersonalYear(
  birthY: number,
  birthM: number,
  birthD: number,
  today: Date = new Date(),
): PersonalYear {
  const isLeapBirth = birthM === 2 && birthD === 29;
  // In a non-leap year a 29 February birthday is observed on 28 February so
  // the personal year always starts on a valid calendar date.
  const observedDay = isLeapBirth && !isLeapYear(today.getFullYear()) ? 28 : birthD;

  const ty = today.getFullYear();
  const thisYearStart = new Date(ty, birthM - 1, observedDay);
  const passed = today >= thisYearStart;
  const startYear = passed ? ty : ty - 1;
  const endYear = startYear + 1;

  // Use 28 February as the anchor date for kin when the real birthday is
  // 29 February — consistent with kinOf()'s normalization.
  const [anchorM, anchorD] = normalizeMonthDay(startYear, birthM, birthD);

  return {
    startYear,
    endYear,
    startDate: new Date(startYear, birthM - 1, observedDay),
    endDate: new Date(endYear, birthM - 1, observedDay),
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
