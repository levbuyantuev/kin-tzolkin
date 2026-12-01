import { currentPersonalYear, kinOf } from "../lib/kin";
import {
  currentWave,
  kinInfo,
  oracle,
  sealByNumber,
  toneByNumber,
  waveDay,
  waveKins,
  waveNumber,
  waveOf,
  waveRange,
  yearText,
} from "../lib/oracle";

let failures = 0;
function check(label: string, actual: unknown, expected: unknown) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(
    `${ok ? "OK  " : "FAIL"} ${label}: получено ${actual}, ожидалось ${expected}`,
  );
}

// --- Кин по датам ---------------------------------------------------------

check("26.07.1987 — опорная дата", kinOf(1987, 7, 26), 34);
check("16.08.1987", kinOf(1987, 8, 16), 55);
check("15.05.1990", kinOf(1990, 5, 15), 17);
check("21.12.2012", kinOf(2012, 12, 21), 207);
check(
  "15.05.2042 — через 52 года кин тот же",
  kinOf(2042, 5, 15),
  kinOf(1990, 5, 15),
);
check("29.02.2000 считается как 28.02", kinOf(2000, 2, 29), kinOf(2000, 2, 28));

// --- Печати и тоны --------------------------------------------------------

check("кин 1 — печать Дракон", kinInfo(1).seal.name, "Красный Дракон");
check("кин 1 — тон Магнитный", kinInfo(1).tone.name, "Магнитный");
check("кин 76 — печать 16", kinInfo(76).sealNumber, 16);
check("кин 76 — тон 11", kinInfo(76).toneNumber, 11);
check("кин 76 — печать Воин", kinInfo(76).seal.name, "Жёлтый Воин");
check("кин 76 — тон Спектральный", kinInfo(76).tone.name, "Спектральный");
check("кин 260 — Солнце", kinInfo(260).seal.name, "Жёлтое Солнце");
check("кин 260 — Космический", kinInfo(260).tone.name, "Космический");

// Названия печатей согласованы по роду: «Синяя Ночь», а не «Синий Ночь».
const WRONG_GENDER = ["Синий Ночь", "Жёлтый Семя", "Синий Рука"];
const allNames = Array.from({ length: 20 }, (_, i) => sealByNumber(i + 1).name);
check(
  "все 20 печатей имеют название",
  allNames.every((n) => n.trim().length > 0),
  true,
);
check(
  "нет рассогласованных названий печатей",
  allNames.some((n) => WRONG_GENDER.includes(n)),
  false,
);
check(
  "все 13 тонов имеют название",
  Array.from({ length: 13 }, (_, i) => toneByNumber(i + 1).name).every(
    (n) => n.trim().length > 0,
  ),
  true,
);

// --- Целостность JSON: тексты правятся руками, поэтому проверяем схему ----

const COLORS = ["red", "white", "blue", "yellow"];
const issues: string[] = [];
const filled = (v: unknown) =>
  typeof v === "string" && v.trim().length > 0 && v === v.trim();

for (let n = 1; n <= 20; n++) {
  const s = sealByNumber(n);
  const where = `seals.json → ${n}`;
  for (const field of [
    "name",
    "color",
    "theme",
    "short",
    "strength",
    "shadow",
    "question",
  ] as const) {
    if (!filled(s[field])) issues.push(`${where}: поле ${field} пустое`);
  }
  if (!COLORS.includes(s.color)) issues.push(`${where}: цвет «${s.color}»`);
  if (!Array.isArray(s.keywords) || s.keywords.length < 2) {
    issues.push(`${where}: нужно минимум 2 ключевых слова`);
  } else if (!s.keywords.every(filled)) {
    issues.push(`${where}: пустое ключевое слово`);
  }
  for (const field of ["work", "relations", "money"] as const) {
    if (!filled(s.inLife?.[field])) issues.push(`${where}: inLife.${field}`);
  }
}

for (let n = 1; n <= 13; n++) {
  const t = toneByNumber(n);
  const where = `tones.json → ${n}`;
  for (const field of ["name", "task", "shadow", "tip"] as const) {
    if (!filled(t[field])) issues.push(`${where}: поле ${field} пустое`);
  }
}

const sealNames = Array.from({ length: 20 }, (_, i) => sealByNumber(i + 1).name);
const toneNames = Array.from({ length: 13 }, (_, i) => toneByNumber(i + 1).name);
if (new Set(sealNames).size !== 20) issues.push("seals.json: повторяются названия");
if (new Set(toneNames).size !== 13) issues.push("tones.json: повторяются названия");

check("схема JSON без ошибок", issues.join("; ") || "ок", "ок");

// --- Оракул: эталонные значения dreamspell-math ---------------------------

const k1 = oracle(1);
check("кин 1 → поддержка", k1.support.kin, 118);
check("кин 1 → испытание", k1.challenge.kin, 131);
check("кин 1 → скрытое", k1.hidden.kin, 260);
check("кин 1 → гид", k1.guide.kin, 1);

const k81 = oracle(81);
check("кин 81 → поддержка", k81.support.kin, 198);
check("кин 81 → испытание", k81.challenge.kin, 211);
check("кин 81 → скрытое", k81.hidden.kin, 180);
check("кин 81 → гид", k81.guide.kin, 185);

const k130 = oracle(130);
check("кин 130 → поддержка", k130.support.kin, 169);
check("кин 130 → испытание", k130.challenge.kin, 260);
check("кин 130 → скрытое", k130.hidden.kin, 131);

// Пример из спецификации: кин 76.
const k76 = oracle(76);
check("кин 76 → поддержка", k76.support.kin, 63);
check("кин 76 → гид", k76.guide.kin, 76);
check("кин 76 → испытание", k76.challenge.kin, 206);
check("кин 76 → скрытое", k76.hidden.kin, 185);

// --- Инварианты оракула на всех 260 кинах --------------------------------

let badSupport = 0;
let badChallenge = 0;
let badHidden = 0;
let badGuide = 0;
for (let k = 1; k <= 260; k++) {
  const o = oracle(k);
  if (oracle(o.support.kin).support.kin !== k) badSupport++;
  if (oracle(o.challenge.kin).challenge.kin !== k) badChallenge++;
  if (oracle(o.hidden.kin).hidden.kin !== k) badHidden++;
  if (o.guide.tone.name !== o.destiny.tone.name) badGuide++;
  if (o.guide.seal.color !== o.destiny.seal.color) badGuide++;
  // Поддержка и испытание сохраняют тон судьбы.
  if (o.support.tone.name !== o.destiny.tone.name) badSupport++;
  if (o.challenge.tone.name !== o.destiny.tone.name) badChallenge++;
}
check("поддержка — обращение и тот же тон", badSupport, 0);
check("испытание — обращение и тот же тон", badChallenge, 0);
check("скрытое — обращение", badHidden, 0);
check("гид того же тона и цвета", badGuide, 0);

// --- Волны ----------------------------------------------------------------

check("волна кина 76 — номер 6", waveNumber(76), 6);
check("волна кина 76 — день 11", waveDay(76), 11);
check("волна кина 76 — диапазон", waveRange(76).join("-"), "66-78");
check("волна кина 76 — 13 кинов", waveKins(76).length, 13);
check("волна кина 76 — печать", waveOf(76).seal.name, "Белый Соединитель Миров");
check("волна кина 1 — печать Дракон", waveOf(1).seal.name, "Красный Дракон");
check("волна кина 260 — номер 20", waveNumber(260), 20);
check("волна кина 260 — печать Звезда", waveOf(260).seal.name, "Жёлтая Звезда");

let badWave = 0;
for (let k = 1; k <= 260; k++) {
  const w = waveOf(k);
  if (!(w.startKin <= k && k <= w.endKin)) badWave++;
  if (w.day < 1 || w.day > 13) badWave++;
  if (w.day !== k - w.startKin + 1) badWave++;
}
check("кин всегда внутри своей волны", badWave, 0);

// --- Текст года -----------------------------------------------------------

const seal17 = sealByNumber(17);
const tone4 = toneByNumber(4);
const yt = yearText(seal17, tone4);
check(
  "заголовок года",
  yt.headline,
  `Год «${seal17.name}» · ${tone4.name} тон`,
);
check("задача года заканчивается точкой", /\.$/.test(yt.task), true);
check("сфера года перечисляет ключевые слова", yt.area.includes(seal17.keywords[0]), true);
check("риск года начинается с подписи", yt.warning.startsWith("Риск года:"), true);
check("вопрос года взят у печати", yt.question, seal17.question);

// --- Личный год -----------------------------------------------------------

const py = currentPersonalYear(1990, 5, 15, new Date(2026, 11, 1));
check("личный год начинается в день рождения", py.startYear, 2026);
check(
  "даты личного года",
  `${py.startDate.getMonth() + 1}-${py.startDate.getDate()} → ${
    py.endDate.getMonth() + 1
  }-${py.endDate.getDate()}`,
  "5-15 → 5-15",
);
check("кин года = кин дня рождения в начале года", py.kin, kinOf(2026, 5, 15));

const leapBefore = currentPersonalYear(2000, 2, 29, new Date(2028, 0, 15));
check("29.02, начало года в невисокосном году", leapBefore.startYear, 2027);
check(
  "29.02, дата начала года",
  leapBefore.startDate.toLocaleDateString("ru-RU"),
  "28.02.2027",
);
check(
  "29.02, дата конца года",
  leapBefore.endDate.toLocaleDateString("ru-RU"),
  "29.02.2028",
);

// --- Текущая волна --------------------------------------------------------

const now = currentWave(new Date(2026, 11, 1));
check("волна на 01.12.2026 — номер 8", now.wave.number, 8);
check("кин дня 01.12.2026", now.todayKin.kin, 97);
console.log(
  `\nТекущая волна на 01.12.2026: №${now.wave.number} «${now.wave.seal.name}», день ${now.wave.day} из 13, кин дня ${now.todayKin.kin}`,
);

console.log(
  failures === 0 ? "\nВСЕ ПРОВЕРКИ ПРОЙДЕНЫ" : `\nПРОВАЛЕНО ПРОВЕРОК: ${failures}`,
);

// Ненулевой код выхода, чтобы сбой проверки не прошёл незамеченным.
if (failures > 0) process.exitCode = 1;
