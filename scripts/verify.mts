import {
  kinOf,
  infoOf,
  oracleOf,
  waveOf,
  currentWave,
  currentPersonalYear,
} from "../lib/kin";

let failures = 0;
function check(label: string, actual: unknown, expected: unknown) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(
    `${ok ? "OK  " : "FAIL"} ${label}: получено ${actual}, ожидалось ${expected}`,
  );
}

// Эталонные значения оракула из тестов библиотеки dreamspell-math.
const k1 = oracleOf(1);
check("кин 1 → аналог", k1.analog.kin, 118);
check("кин 1 → антипод", k1.antipode.kin, 131);
check("кин 1 → оккульт", k1.occult.kin, 260);
check("кин 1 → гид", k1.guide.kin, 1);

const k81 = oracleOf(81);
check("кин 81 → аналог", k81.analog.kin, 198);
check("кин 81 → антипод", k81.antipode.kin, 211);
check("кин 81 → оккульт", k81.occult.kin, 180);
check("кин 81 → гид (Красный Электрический Змей)", k81.guide.kin, 185);

const k130 = oracleOf(130);
check("кин 130 → аналог", k130.analog.kin, 169);
check("кин 130 → антипод", k130.antipode.kin, 260);
check("кин 130 → оккульт", k130.occult.kin, 131);

// Волны: 1 → Дракон, 81 → Буря, 130 → Зеркало, 131 → Обезьяна, 260 → Звезда.
check("волна кина 1", waveOf(1).seal.name, "Красный Дракон");
check("волна кина 81", waveOf(81).seal.name, "Синяя Буря");
check("волна кина 130", waveOf(130).seal.name, "Белое Зеркало");
check("волна кина 131", waveOf(131).seal.name, "Синяя Обезьяна");
check("волна кина 260", waveOf(260).seal.name, "Жёлтая Звезда");
check("номер волны кина 260", waveOf(260).number, 20);
check(
  "волна кина 1 — диапазон",
  `${waveOf(1).startKin}-${waveOf(1).endKin}`,
  "1-13",
);

// Инварианты по всем 260 кинам.
let badAnalog = 0;
let badAntipode = 0;
let badGuide = 0;
let badWave = 0;
for (let k = 1; k <= 260; k++) {
  const o = oracleOf(k);
  if (oracleOf(o.analog.kin).analog.kin !== k) badAnalog++;
  if (oracleOf(o.antipode.kin).antipode.kin !== k) badAntipode++;
  if (o.guide.tone.name !== infoOf(k).tone.name) badGuide++;
  if (o.guide.color !== infoOf(k).color) badGuide++;
  const w = waveOf(k);
  if (!(w.startKin <= k && k <= w.endKin)) badWave++;
}
check("аналог — инволюция на 260 кинах", badAnalog, 0);
check("антипод — инволюция на 260 кинах", badAntipode, 0);
check("гид сохраняет тон и цвет", badGuide, 0);
check("кин внутри своей волны", badWave, 0);

// Кин по-прежнему совпадает с эталонными датами.
check("16.08.1987", kinOf(1987, 8, 16), 55);
check("15.05.1990", kinOf(1990, 5, 15), 17);
check("21.12.2012", kinOf(2012, 12, 21), 207);

// Рождённые 29 февраля: границы личного года не должны съезжать на 1 марта.
const leapBefore = currentPersonalYear(2000, 2, 29, new Date(2028, 0, 15));
check("29.02.2000, начало года в невисокосном году", leapBefore.startYear, 2027);
check(
  "29.02.2000, дата начала года",
  leapBefore.startDate.toLocaleDateString("ru-RU"),
  "28.02.2027",
);
check(
  "29.02.2000, дата конца года",
  leapBefore.endDate.toLocaleDateString("ru-RU"),
  "29.02.2028",
);
const leapAfter = currentPersonalYear(2000, 2, 29, new Date(2028, 2, 1));
check("29.02.2000, год начался 29 февраля", leapAfter.startYear, 2028);
check(
  "29.02.2000, конец года в невисокосном году",
  leapAfter.endDate.toLocaleDateString("ru-RU"),
  "28.02.2029",
);
check(
  "кин года для 29 февраля = кин 28 февраля",
  leapAfter.kin,
  kinOf(2028, 2, 28),
);

const now = currentWave(new Date(2026, 11, 1));
console.log(
  `\nТекущая волна на 01.12.2026: №${now.wave.number} «${now.wave.seal.name}», день ${now.dayInWave} из 13, кин дня ${now.todayKin.kin}`,
);

console.log(
  failures === 0 ? "\nВСЕ ПРОВЕРКИ ПРОЙДЕНЫ" : `\nПРОВАЛЕНО ПРОВЕРОК: ${failures}`,
);

// Ненулевой код выхода, чтобы сбой проверки не прошёл незамеченным.
if (failures > 0) process.exitCode = 1;