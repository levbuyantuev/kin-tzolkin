"use client";

import { useMemo, useState } from "react";
import {
  kinOf,
  infoOf,
  currentPersonalYear,
  oracleOf,
  waveOf,
  currentWave,
  formatDateRu,
  type KinInfo,
  type Oracle,
  type PersonalYear,
  type Wave,
} from "@/lib/kin";

interface Result {
  birth: KinInfo;
  personal: PersonalYear;
  year: KinInfo;
  oracle: Oracle;
  birthWave: Wave;
  now: { wave: Wave; todayKin: KinInfo; dayInWave: number };
}

const COLOR_CLASS: Record<string, string> = {
  Красный: "red",
  Белый: "white",
  Синий: "blue",
  Жёлтый: "yellow",
};

// «Волна» женского рода, поэтому цвет в этом словосочетании согласуется иначе.
const COLOR_FEMININE: Record<string, string> = {
  Красный: "красная",
  Белый: "белая",
  Синий: "синяя",
  Жёлтый: "жёлтая",
};

function OracleCell({
  role,
  hint,
  info,
}: {
  role: string;
  hint: string;
  info: KinInfo;
}) {
  return (
    <div className="oracle-cell">
      <p className="oracle-role">{role}</p>
      <p className="oracle-kin">Кин {info.kin}</p>
      <p className="oracle-name">{info.seal.name}</p>
      <p className="oracle-tone">{info.tone.name} тон</p>
      <p className="oracle-hint">{hint}</p>
    </div>
  );
}

export default function Home() {
  const [date, setDate] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [error, setError] = useState("");

  const isLeapBirth = useMemo(() => {
    if (!date) return false;
    const [, m, d] = date.split("-").map(Number);
    return m === 2 && d === 29;
  }, [date]);

  const calc = () => {
    if (!date) return;
    const [y, m, d] = date.split("-").map(Number);
    const chosen = new Date(y, m - 1, d);
    const today = new Date();
    if (chosen > today) {
      setError("Дата рождения не может быть в будущем.");
      setRes(null);
      return;
    }
    setError("");

    const birth = infoOf(kinOf(y, m, d));
    const personal = currentPersonalYear(y, m, d, today);
    const now = currentWave(today);

    setRes({
      birth,
      personal,
      year: infoOf(personal.kin),
      oracle: oracleOf(birth.kin),
      birthWave: waveOf(birth.kin),
      now,
    });
  };

  return (
    <main className="page">
      <header className="hero">
        <h1>Календарь Цолькин</h1>
        <p className="subtitle">
          Введите дату рождения, чтобы узнать свой кин по системе Dreamspell,
          задачу текущего личного года, оракул пятой силы и волну.
        </p>
      </header>

      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          calc();
        }}
      >
        <label htmlFor="birth">Дата рождения</label>
        <input
          id="birth"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          min="1900-01-01"
          required
        />
        <button type="submit" disabled={!date}>
          Рассчитать
        </button>
      </form>

      {error && <p className="note note-error">{error}</p>}

      {isLeapBirth && (
        <p className="note">
          Вы родились 29 февраля. В системе Dreamspell этот день считается «вне
          времени» (0.0 Hunab Ku). Для кина рождения используется 28 февраля —
          стандартное правило декодера Foundation for the Law of Time, когда
          время рождения неизвестно.
        </p>
      )}

      {res && (
        <section className="results">
          <article className="card">
            <h2>Кин рождения</h2>
            <div className="kin-head">
              <p className="kin-number">Кин {res.birth.kin}</p>
              <span className={`chip chip-${COLOR_CLASS[res.birth.color]}`}>
                {res.birth.seal.color} · {res.birth.seal.family}
              </span>
            </div>
            <p className="kin-name">
              {res.birth.seal.name} · {res.birth.tone.name} тон
            </p>

            <dl className="seal-meta">
              <div>
                <dt>Сила</dt>
                <dd>{res.birth.seal.power}</dd>
              </div>
              <div>
                <dt>Действие</dt>
                <dd>{res.birth.seal.action}</dd>
              </div>
              <div>
                <dt>Сущность</dt>
                <dd>{res.birth.seal.essence}</dd>
              </div>
            </dl>

            <p className="seal-text">{res.birth.seal.text}</p>
            <p className="seal-shadow">
              <strong>Тень печати:</strong> {res.birth.seal.shadow}
            </p>
            <p className="seal-question">{res.birth.seal.question}</p>

            <div className="tone-block">
              <h3>Тон: {res.birth.tone.name}</h3>
              <p>
                <strong>Задача тона:</strong> {res.birth.tone.task}.
              </p>
              <p className="muted">Тень тона: {res.birth.tone.shadow}.</p>
            </div>
          </article>

          <article className="card">
            <h2>Задача личного года</h2>
            <p className="period">
              {formatDateRu(res.personal.startDate)} —{" "}
              {formatDateRu(res.personal.endDate)}
            </p>
            <div className="kin-head">
              <p className="kin-number">Кин года {res.year.kin}</p>
              <span className={`chip chip-${COLOR_CLASS[res.year.color]}`}>
                {res.year.seal.color} · {res.year.seal.family}
              </span>
            </div>
            <p className="kin-name">
              {res.year.seal.name} · {res.year.tone.name} тон
            </p>

            <p className="kin-task">
              <strong>Задача года:</strong> {res.year.tone.task}.
            </p>
            <p className="kin-task">
              <strong>Сфера года:</strong> {res.year.seal.power} —{" "}
              {res.year.seal.essence}.
            </p>
            <p className="reflection">Вопрос года: {res.year.seal.question}</p>
          </article>

          <article className="card">
            <h2>Оракул пятой силы</h2>
            <p className="muted">
              Пять позиций, которые Dreamspell связывает с вашим кином.
            </p>
            <div className="oracle-grid">
              <OracleCell
                role="Судьба"
                hint="кто вы по кину"
                info={res.oracle.destiny}
              />
              <OracleCell
                role="Поддержка"
                hint="на что опереться"
                info={res.oracle.analog}
              />
              <OracleCell
                role="Гид"
                hint="куда ведёт"
                info={res.oracle.guide}
              />
              <OracleCell
                role="Испытание"
                hint="что проверяет"
                info={res.oracle.antipode}
              />
              <OracleCell
                role="Скрытое"
                hint="что действует незаметно"
                info={res.oracle.occult}
              />
            </div>
          </article>

          <article className="card">
            <h2>Волна</h2>
            <div className="wave-row">
              <p className="wave-title">
                Волна рождения — №{res.birthWave.number} из 20
              </p>
              <p className="muted">
                «{res.birthWave.seal.name}», кины {res.birthWave.startKin}–
                {res.birthWave.endKin},{" "}
                {COLOR_FEMININE[res.birthWave.seal.color]} волна. Ваш кин —{" "}
                {((res.birth.kin - res.birthWave.startKin) % 13) + 1}-й день из
                13.
              </p>
            </div>
            <div className="wave-row">
              <p className="wave-title">
                Волна сейчас — №{res.now.wave.number} из 20
              </p>
              <p className="muted">
                «{res.now.wave.seal.name}», кины {res.now.wave.startKin}–
                {res.now.wave.endKin}. Сегодня{" "}
                {res.now.dayInWave}-й день волны, кин{" "}
                {res.now.todayKin.kin} ({res.now.todayKin.seal.name},{" "}
                {res.now.todayKin.tone.name.toLowerCase()} тон).
              </p>
            </div>
          </article>

          <details className="why">
            <summary>Почему другой калькулятор показывает другой знак?</summary>
            <p>Существует два распространённых подхода к календарю Цолькин:</p>
            <ul>
              <li>
                <strong>Dreamspell</strong> — современная система Хосе
                Аргуэльеса. Опорная дата 26 июля 1987 года = кин 34. День
                29 февраля исключается из счёта. Этот калькулятор использует
                именно её.
              </li>
              <li>
                <strong>Традиционный счёт майя</strong> с корреляцией GMT
                (584283). Например, для 21 декабря 2012 года Dreamspell даёт кин
                207 (Синяя Кристаллическая Рука), а традиционный счёт —
                <em> 4 Ajaw</em>. Это разные системы, а не погрешность
                вычисления.
              </li>
            </ul>
          </details>

          <p className="disclaimer">
            Dreamspell — это эзотерическая интерпретация календаря Цолькин, а не
            научный прогноз. Тексты печатей и тонов носят символический характер
            и предложены для самостоятельного размышления.
          </p>
        </section>
      )}
    </main>
  );
}