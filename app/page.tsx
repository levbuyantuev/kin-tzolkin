"use client";

import { useMemo, useState } from "react";
import Card from "@/components/Card";
import {
  currentPersonalYear,
  formatDateRu,
  kinOf,
  type PersonalYear,
} from "@/lib/kin";
import {
  currentWave,
  kinInfo,
  oracle,
  waveKins,
  waveOf,
  yearText,
  type KinInfo,
  type Oracle,
  type Wave,
  type YearText,
} from "@/lib/oracle";

interface Result {
  birth: KinInfo;
  personal: PersonalYear;
  year: KinInfo;
  yearText: YearText;
  oracle: Oracle;
  birthWave: Wave;
  nowWave: Wave;
  todayKin: KinInfo;
}

const ORACLE_TILES: Array<{ key: keyof Oracle; role: string; hint: string }> = [
  { key: "destiny", role: "Судьба", hint: "кто вы по кину" },
  { key: "support", role: "Поддержка", hint: "на что опереться" },
  { key: "guide", role: "Гид", hint: "куда ведёт" },
  { key: "challenge", role: "Испытание", hint: "что проверяет" },
  { key: "hidden", role: "Скрытое", hint: "что действует незаметно" },
];

function buildShareText(r: Result): string {
  const origin =
    typeof window === "undefined"
      ? "https://kin-tzolkin.vercel.app"
      : window.location.origin;
  return [
    `Мой кин по Цолькину: ${r.birth.kin} — ${r.birth.seal.name}, ${r.birth.tone.name} тон.`,
    r.birth.seal.short,
    `${r.yearText.headline}: ${r.yearText.task}`,
    origin,
  ].join("\n");
}

function WaveStrip({ wave }: { wave: Wave }) {
  return (
    <ol
      className="wave"
      aria-label={`Волна «${wave.seal.name}», дни ${wave.startKin}–${wave.endKin}`}
    >
      {waveKins(wave.startKin).map((kin, index) => {
        const day = index + 1;
        const active = day === wave.day;
        return (
          <li
            key={kin}
            className={active ? "wave-cell is-active" : "wave-cell"}
            aria-current={active ? "date" : undefined}
            title={`${day}-й день волны, кин ${kin}`}
          >
            {kin}
          </li>
        );
      })}
    </ol>
  );
}

export default function Home() {
  const [date, setDate] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);  const isLeapBirth = useMemo(() => {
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
    setCopied(false);

    const birth = kinInfo(kinOf(y, m, d));
    const personal = currentPersonalYear(y, m, d, today);
    const year = kinInfo(personal.kin);
    const now = currentWave(today);

    setRes({
      birth,
      personal,
      year,
      yearText: yearText(year.seal, year.tone),
      oracle: oracle(birth.kin),
      birthWave: waveOf(birth.kin),
      nowWave: now.wave,
      todayKin: now.todayKin,
    });
  };

  const copy = async () => {
    if (!res) return;
    try {
      await navigator.clipboard.writeText(buildShareText(res));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Не удалось скопировать — выделите текст вручную.");
    }
  };

  const share = async () => {
    if (!res) return;
    const text = buildShareText(res);
    if (navigator.share) {
      try {
        await navigator.share({ title: "Календарь Цолькин", text });
        return;
      } catch {
        // Пользователь отменил диалог — молча ничего не делаем.
        return;
      }
    }
    await copy();
  };

  return (
    <main className="page">
      <header className="hero">
        <h1>Календарь Цолькин</h1>
        <p className="subtitle">
          Введите дату рождения, чтобы увидеть свой кин по системе Dreamspell,
          задачу текущего личного года, оракул и волну.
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

      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "Скопировано" : ""}
      </p>

      {res && (
        <section className="results">
          <Card
            title="Ваш кин"
            color={res.birth.seal.color}
            actions={
              <>
                <button type="button" className="btn" onClick={copy}>
                  {copied ? "Скопировано" : "Скопировать"}
                </button>
                <button type="button" className="btn" onClick={share}>
                  Поделиться
                </button>
              </>
            }
          >
            <p className="kin-hero-number">Кин {res.birth.kin}</p>
            <p className="kin-hero-name">
              {res.birth.seal.name} · {res.birth.tone.name} тон
            </p>
            <p className="kin-hero-short">{res.birth.seal.short}</p>
            <p className="chips">
              <span className="chip">{res.birth.seal.theme}</span>
              <span className="chip">
                печать {res.birth.sealNumber} из 20
              </span>
              <span className="chip">тон {res.birth.toneNumber} из 13</span>
            </p>
          </Card>

          <Card title="Задача года" color={res.year.seal.color}>
            <p className="period">
              {formatDateRu(res.personal.startDate)} —{" "}
              {formatDateRu(res.personal.endDate)}
            </p>
            <p className="year-headline">{res.yearText.headline}</p>
            <p className="muted">
              Кин года {res.year.kin} · печать {res.year.sealNumber} из 20 ·
              тон {res.year.toneNumber} из 13
            </p>

            <div className="year-task">
              <p className="label">Задача</p>
              <p>{res.yearText.task}</p>
            </div>

            <p className="line">{res.yearText.area}</p>
            <p className="line">
              <strong>Совет:</strong> {res.yearText.advice}
            </p>
            <p className="line line-risk">{res.yearText.warning}</p>
            <p className="question">{res.yearText.question}</p>
          </Card>

          <Card title="Сильные стороны и тень" color={res.birth.seal.color}>
            <div className="cols">
              <div className="col">
                <h3>Как проявляется</h3>
                <p>{res.birth.seal.strength}</p>
              </div>
              <div className="col">
                <h3>Тень</h3>
                <p className="shadow-text">{res.birth.seal.shadow}</p>
              </div>
            </div>
            <p className="question">{res.birth.seal.question}</p>
          </Card>

          <Card title="В жизни" color={res.birth.seal.color}>
            <dl className="life">
              <div>
                <dt>Работа</dt>
                <dd>{res.birth.seal.inLife.work}</dd>
              </div>
              <div>
                <dt>Отношения</dt>
                <dd>{res.birth.seal.inLife.relations}</dd>
              </div>
              <div>
                <dt>Деньги</dt>
                <dd>{res.birth.seal.inLife.money}</dd>
              </div>
            </dl>
          </Card>

          <Card title="Оракул" color={res.birth.seal.color}>
            <p className="muted">
              Пять позиций, которые Dreamspell связывает с вашим кином.
            </p>
            <div className="oracle-grid">
              {ORACLE_TILES.map((tile) => {
                const info = res.oracle[tile.key];
                return (
                  <div className="oracle-cell" key={tile.key}>
                    <p className="oracle-role">{tile.role}</p>
                    <p className="oracle-kin">Кин {info.kin}</p>
                    <p className="oracle-name">{info.seal.name}</p>
                    <p className="oracle-tone">{info.tone.name} тон</p>
                    <p className="oracle-hint">{tile.hint}</p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title="Волна" color={res.birthWave.seal.color}>
            <div className="wave-block">
              <p className="wave-title">
                Волна рождения — №{res.birthWave.number} из 20
              </p>
              <p className="muted">
                «{res.birthWave.seal.name}», кины {res.birthWave.startKin}–
                {res.birthWave.endKin}. Ваш день — {res.birthWave.day}-й из 13.
              </p>
              <WaveStrip wave={res.birthWave} />
            </div>

            <div className="wave-block">
              <p className="wave-title">
                Волна сейчас — №{res.nowWave.number} из 20
              </p>
              <p className="muted">
                «{res.nowWave.seal.name}», кины {res.nowWave.startKin}–
                {res.nowWave.endKin}. Сегодня {res.nowWave.day}-й день, кин{" "}
                {res.todayKin.kin} ({res.todayKin.seal.name},{" "}
                {res.todayKin.tone.name.toLowerCase()} тон).
              </p>
              <WaveStrip wave={res.nowWave} />
            </div>
          </Card>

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
            Календарь Цолькин в системе Dreamspell — это символическая практика
            для размышления, а не научный прогноз. Тексты печатей и тонов носят
            символический характер.
          </p>
        </section>
      )}
    </main>
  );
}
