"use client";

import { useMemo, useState } from "react";
import {
  kinOf,
  describe,
  currentPersonalYear,
  formatDateRu,
} from "@/lib/kin";

interface Result {
  birth: ReturnType<typeof describe>;
  year: ReturnType<typeof describe>;
  personal: ReturnType<typeof currentPersonalYear>;
}

export default function Home() {
  const [date, setDate] = useState("");
  const [res, setRes] = useState<Result | null>(null);

  const isLeapBirth = useMemo(() => {
    if (!date) return false;
    const [, m, d] = date.split("-").map(Number);
    return m === 2 && d === 29;
  }, [date]);

  const calc = () => {
    if (!date) return;
    const [y, m, d] = date.split("-").map(Number);
    const birth = describe(kinOf(y, m, d));
    const personal = currentPersonalYear(y, m, d);
    const year = describe(personal.kin);
    setRes({ birth, year, personal });
  };

  return (
    <main className="page">
      <header className="hero">
        <h1>Календарь Цолькин</h1>
        <p className="subtitle">
          Введите дату рождения, чтобы узнать свой кин по системе Dreamspell и
          задачу текущего личного года.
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
          max="2099-12-31"
          min="1900-01-01"
          required
        />
        <button type="submit" disabled={!date}>
          Рассчитать
        </button>
      </form>

      {isLeapBirth && (
        <p className="note">
          Вы родились 29 февраля. В системе Dreamspell этот день считается
          «вне времени» (0.0 Hunab Ku). Для расчёта кина рождения используется
          28 февраля — это стандартное правило декодера Foundation for the Law
          of Time, когда время рождения неизвестно.
        </p>
      )}

      {res && (
        <section className="results">
          <article className="card">
            <h2>Кин рождения</h2>
            <p className="kin-number">Кин {res.birth.kin}</p>
            <p className="kin-name">
              {res.birth.sealName}, {res.birth.toneName} тон
            </p>
            <p className="kin-task">Тон: {res.birth.toneTask}.</p>
            <p className="kin-task">Печать: {res.birth.sealTask}.</p>
          </article>

          <article className="card">
            <h2>Задача личного года</h2>
            <p className="period">
              {formatDateRu(res.personal.startDate)} —{" "}
              {formatDateRu(res.personal.endDate)}
            </p>
            <p className="kin-number">Кин года {res.year.kin}</p>
            <p className="kin-name">
              {res.year.sealName}, {res.year.toneName} тон
            </p>
            <p className="kin-task">
              <strong>Задача года:</strong> {res.year.toneTask}.
            </p>
            <p className="kin-task">
              <strong>Сфера года:</strong> {res.year.sealTask}.
            </p>
            <p className="reflection">
              Вопрос для размышления: чему этот год хочет вас научить и какой
              первый шаг вы можете сделать уже сейчас?
            </p>
          </article>

          <details className="why">
            <summary>Почему другой калькулятор показывает другой знак?</summary>
            <p>
              Существует два распространённых подхода к календарю Цолькин:
            </p>
            <ul>
              <li>
                <strong>Dreamspell</strong> — современная система Хосе
                Аргуэльеса. Опорная дата 26 июля 1987 года = кин 34. День
                29 февраля исключается из счёта. Этот калькулятор использует
                именно её.
              </li>
              <li>
                <strong>Традиционный счёт майя</strong> с корреляцией GMT
                (584283). Например, для 21 декабря 2012 года Dreamspell даёт
                кин 207 (Синяя Кристаллическая Рука), а традиционный счёт —
                <em> 4 Ajaw</em>. Это разные системы, а не погрешность
                вычисления.
              </li>
            </ul>
          </details>

          <p className="disclaimer">
            Dreamspell — это эзотерическая интерпретация календаря Цолькин, а
            не научный прогноз. Тексты тонов и печатей носят символический
            характер и предложены для самостоятельного размышления.
          </p>
        </section>
      )}
    </main>
  );
}
