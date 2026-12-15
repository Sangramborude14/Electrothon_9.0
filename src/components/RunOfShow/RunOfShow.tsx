"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { Cinzel } from "next/font/google";
import { DAYS, TAG_KANJI, type ShowDay, type ShowEvent } from "./data";
import "./run-of-show.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["500", "700", "900"], display: "swap" });

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Fires once, the first time the element scrolls into view. */
function useInView<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

/** Deterministic pseudo-random, so server and client render identical petals. */
function rand(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return Math.round((value - Math.floor(value)) * 1000) / 1000;
}

const PETALS = Array.from({ length: 22 }, (_, i) => ({
  x: Math.round(rand(i, 1) * 100),
  size: 9 + Math.round(rand(i, 2) * 10),
  duration: 11 + Math.round(rand(i, 3) * 11),
  delay: -Math.round(rand(i, 4) * 22),
  drift: 40 + Math.round(rand(i, 5) * 90),
}));

/* ------------------------------------------------------------------ */
/*  Decorative SVG                                                     */
/* ------------------------------------------------------------------ */

function Torii() {
  return (
    <svg className="ros-torii" viewBox="0 0 400 300" aria-hidden="true" focusable="false">
      <path d="M6 52 Q200 14 394 52 L384 76 Q200 46 16 76 Z" />
      <rect x="40" y="92" width="320" height="18" rx="2" />
      <rect x="74" y="76" width="22" height="224" />
      <rect x="304" y="76" width="22" height="224" />
      <rect x="184" y="54" width="32" height="42" />
    </svg>
  );
}

function Mountains() {
  return (
    <svg className="ros-mountains" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="ros-mount-far" d="M0 220 L120 150 L210 195 L360 90 L470 170 L600 120 L760 205 L900 100 L1040 180 L1180 130 L1300 190 L1440 140 V320 H0 Z" />
      <path className="ros-mount-near" d="M0 270 L150 205 L260 245 L430 170 L560 240 L720 190 L880 255 L1030 200 L1200 262 L1330 220 L1440 250 V320 H0 Z" />
    </svg>
  );
}

function Blade() {
  const [ref, seen] = useInView<HTMLDivElement>(0.6);
  return (
    <div ref={ref} className="ros-blade" data-in={seen} aria-hidden="true">
      <span className="ros-blade-guard" />
      <span className="ros-blade-edge" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Event card                                                         */
/* ------------------------------------------------------------------ */

type Ripple = { id: number; x: number; y: number };
let rippleId = 0;

function EventCard({
  event,
  index,
  open,
  onToggle,
}: {
  event: ShowEvent;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const [ref, seen] = useInView<HTMLLIElement>(0.15);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [slash, setSlash] = useState(0);
  const uid = useId();
  const panelId = `${uid}-panel`;
  const buttonId = `${uid}-button`;
  const side = index % 2 === 0 ? "left" : "right";

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    // Keyboard activation reports 0,0, so fall back to the card centre.
    const keyboard = e.clientX === 0 && e.clientY === 0;
    const x = keyboard ? box.width / 2 : e.clientX - box.left;
    const y = keyboard ? box.height / 2 : e.clientY - box.top;
    setRipples((list) => [...list, { id: ++rippleId, x, y }]);
    setSlash((n) => n + 1);
    onToggle();
  }

  return (
    <li ref={ref} className="ros-item" data-side={side} data-in={seen} data-open={open}>
      <span className="ros-node" aria-hidden="true" />
      <div className="ros-card" data-open={open}>
        <h4 className="ros-card-head">
          <button
            id={buttonId}
            type="button"
            className="ros-card-button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={handleClick}
          >
            <span className="ros-seal" aria-hidden="true">
              <span>{TAG_KANJI[event.tag]}</span>
            </span>
            <span className="ros-card-text">
              <span className="ros-time">{event.time}</span>
              <span className="ros-title">{event.title}</span>
              <span className="ros-tag">{event.tag}</span>
            </span>
            <span className="ros-chevron" aria-hidden="true" />
            <span className="ros-sheen" aria-hidden="true" />
            {slash > 0 && <i key={slash} className="ros-slash" aria-hidden="true" />}
            {ripples.map((r) => (
              <i
                key={r.id}
                className="ros-ripple"
                aria-hidden="true"
                style={{ left: r.x, top: r.y }}
                onAnimationEnd={() => setRipples((list) => list.filter((item) => item.id !== r.id))}
              />
            ))}
          </button>
        </h4>

        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          className="ros-unroll"
          data-open={open}
          inert={!open}
        >
          <div className="ros-unroll-clip">
            <div className="ros-paper">
              <p>{event.description}</p>
              {event.venue && (
                <p className="ros-venue">
                  <b>Venue</b> {event.venue}
                </p>
              )}
              {event.notes && (
                <ul>
                  {event.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function RunOfShow({ days = DAYS }: { days?: ShowDay[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [dayIndex, setDayIndex] = useState(0);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const day = days[Math.min(dayIndex, days.length - 1)];

  // One rAF-throttled scroll handler drives parallax, the page progress bar
  // and the blade that fills along the timeline.
  useEffect(() => {
    const root = rootRef.current;
    const timeline = timelineRef.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty("--scroll", String(Math.round(y)));
      root.style.setProperty("--page", String(max > 0 ? Math.min(1, y / max) : 0));
      if (timeline) {
        const box = timeline.getBoundingClientRect();
        const fill = (window.innerHeight * 0.62 - box.top) / box.height;
        timeline.style.setProperty("--fill", String(Math.min(1, Math.max(0, fill))));
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [dayIndex]);

  function selectDay(next: number) {
    setDayIndex(next);
    setOpenKey(null);
  }

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + days.length) % days.length;
    selectDay(next);
    document.getElementById(`ros-tab-${next}`)?.focus();
  }

  const title = "RUN OF SHOW".split("");

  return (
    <div ref={rootRef} className={`ros ${cinzel.className}`} style={{ "--tab": dayIndex } as CSSProperties}>
      <div className="ros-progress" aria-hidden="true" />

      <div className="ros-petals" aria-hidden="true">
        {PETALS.map((p, i) => (
          <span
            key={i}
            className="ros-petal"
            style={
              {
                "--x": `${p.x}%`,
                "--s": `${p.size}px`,
                "--t": `${p.duration}s`,
                "--d": `${p.delay}s`,
                "--drift": `${p.drift}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <header className="ros-hero">
        <div className="ros-sun" aria-hidden="true" />
        <Torii />
        <Mountains />
        <Link href="/" className="ros-back">
          <span aria-hidden="true">←</span> Back to the shrine
        </Link>
        <div className="ros-hero-copy">
          <p className="ros-kicker">Electrothon 9.0</p>
          <h1 aria-label="Run of Show">
            {title.map((ch, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="ros-letter"
                data-space={ch === " "}
                style={{ "--i": i } as CSSProperties}
              >
                {ch === " " ? " " : ch}
              </span>
            ))}
          </h1>
          <p className="ros-kanji" lang="ja" aria-hidden="true">
            式次第
          </p>
          <p className="ros-theme">Kintsugi of Paragons</p>
        </div>
        <span className="ros-scroll-cue" aria-hidden="true">
          Scroll
          <i />
        </span>
      </header>

      <main className="ros-main">
        <Blade />

        <div className="ros-tabs" role="tablist" aria-label="Choose a day">
          <span className="ros-tab-indicator" aria-hidden="true" style={{ "--count": days.length } as CSSProperties} />
          {days.map((d, i) => (
            <button
              key={d.label}
              id={`ros-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === dayIndex}
              aria-controls="ros-timeline"
              tabIndex={i === dayIndex ? 0 : -1}
              className="ros-tab"
              onClick={() => selectDay(i)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <span className="ros-tab-kanji" lang="ja" aria-hidden="true">
                {d.kanji}
              </span>
              <span>{d.label}</span>
            </button>
          ))}
        </div>

        <div key={dayIndex} className="ros-day" id="ros-timeline" role="tabpanel" aria-labelledby={`ros-tab-${dayIndex}`}>
          <div className="ros-day-head">
            <h2>{day.title}</h2>
            <p>{day.blurb}</p>
            <p className="ros-note">Sample agenda · all times IST</p>
          </div>

          <div ref={timelineRef} className="ros-timeline">
            <span className="ros-spine" aria-hidden="true">
              <span className="ros-spine-fill" />
              <span className="ros-spine-tip" />
            </span>
            <ol className="ros-list">
            {day.events.map((event, i) => {
              const key = `${dayIndex}-${i}`;
              return (
                <EventCard
                  key={key}
                  event={event}
                  index={i}
                  open={openKey === key}
                  onToggle={() => setOpenKey((current) => (current === key ? null : key))}
                />
              );
            })}
            </ol>
          </div>
        </div>

        <footer className="ros-footer">
          <Blade />
          <p className="ros-footer-line">Every break, mended in gold.</p>
          <p className="ros-footer-sub" lang="ja" aria-hidden="true">
            金継ぎ
          </p>
        </footer>
      </main>
    </div>
  );
}
