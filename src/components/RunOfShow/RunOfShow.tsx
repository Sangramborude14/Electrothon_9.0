"use client";

/**
 * Electrothon 9.0 – Run of Show
 *
 * Needs:  npm i framer-motion
 * Stack:  Next.js (App Router) + Tailwind + TypeScript
 *
 * What's in here
 *  1. One card style only (dark blue, no accent line on top)
 *  2. Winding gold route that draws itself as you scroll
 *  3. Ink-spill hover: liquid splash grows from the cursor, text flips colour
 *  4. Slight zoom on hover
 *  5. Click -> the card unrolls a paper scroll
 *  6. Cherry-blossom wind layer that reacts to scrolling
 */

import { useEffect, useId, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import ChronicleRoute from "./ChronicleRoute";
import ParallaxBackground from "./ParallaxBackground";
import "./chronicle.css";

const EASE_OUT = [0.18, 0.85, 0.28, 1] as const;
const EASE_IN = [0.5, 0, 0.75, 0.45] as const;

/* ------------------------------------------------------------------ */
/*  Theme – tweak here                                                 */
/* ------------------------------------------------------------------ */
const C = {
  card: "#131C43", // dark blue card
  cream: "#F3ECDD",
  creamSoft: "rgba(243,236,221,0.75)",
  gold: "#B8965A", // muted, aged gold (spine, nodes)
  goldText: "#C9A66B", // gold used for text on dark blue
  ink: "#EADFC6", // colour of the spilled ink
  inkText: "#0B1020", // text colour once the ink covers it
  inkTextSoft: "#3A3F5C",
  inkGoldText: "#7A5A1F",
};

/* ------------------------------------------------------------------ */
/*  Types + placeholder data (replace with the real schedule)          */
/* ------------------------------------------------------------------ */
export type ShowEvent = {
  time: string;
  title: string;
  tag: string; // Ceremony / Hacking / Meal / Workshop / Judging ...
  description?: string; // shown inside the scroll
  venue?: string;
  notes?: string[];
};

export type ShowDay = {
  label: string; // tab label
  title: string; // big title under "Run of Show"
  blurb: string;
  events: ShowEvent[];
};

const DAYS: ShowDay[] = [
  {
    label: "Day 1",
    title: "Day 1",
    blurb: "Arrival at the courtyard, problem forging, and the first night of building.",
    events: [
      {
        time: "09:00 AM – 10:30 AM",
        title: "Opening Ceremony & Check-in",
        tag: "Ceremony",
        description: "Teams arrive, collect their badges and settle in before the theme is revealed.",
        venue: "Main Auditorium",
        notes: ["Carry a college ID", "Check-in desks open at 8:30 AM"],
      },
      {
        time: "11:00 AM",
        title: "Hacking Begins",
        tag: "Hacking",
        description: "The forge is lit. Clocks start and teams begin building.",
        venue: "Hack Arena",
      },
      {
        time: "01:30 PM – 02:30 PM",
        title: "Midday Meal",
        tag: "Meal",
        description: "Lunch for all registered participants.",
        venue: "Mess Hall",
      },
      {
        time: "03:30 PM – 04:45 PM",
        title: "Workshop: Resilient Architecture & Rapid Prototyping",
        tag: "Workshop",
        description: "Design systems that survive failure and get a prototype running fast.",
        venue: "Seminar Hall",
        notes: ["Bring your laptop"],
      },
      {
        time: "07:30 PM – 09:00 PM",
        title: "First Mentor Check-in",
        tag: "Judging",
        description: "Mentors visit each team to review direction and unblock problems.",
        venue: "Hack Arena",
      },
      {
        time: "11:30 PM – 02:00 AM",
        title: "Midnight Fuel & Late-Night Build Sprint",
        tag: "Hacking",
        description: "Snacks, caffeine and a quiet push through the night.",
        venue: "Hack Arena",
      },
    ],
  },
  {
    label: "Day 2",
    title: "Day 2",
    blurb: "The final push, judging, and the golden seams revealed.",
    events: [
      { time: "08:00 AM", title: "Breakfast", tag: "Meal", venue: "Mess Hall", description: "Fuel up for the final stretch." },
      { time: "11:00 AM", title: "Final Mentor Round", tag: "Judging", venue: "Hack Arena", description: "Last feedback before submissions close." },
      { time: "01:00 PM", title: "Hacking Ends", tag: "Hacking", description: "Pens down. Final submissions lock." },
      { time: "03:00 PM", title: "Project Demos & Judging", tag: "Judging", venue: "Hack Arena", description: "Each team presents to the judging panel." },
      { time: "06:00 PM", title: "Closing Ceremony & Prizes", tag: "Ceremony", venue: "Main Auditorium", description: "Winners are announced and the event closes." },
    ],
  },
];

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */
export default function RunOfShow({ days = DAYS }: { days?: ShowDay[] }) {
  const reduced = !!useReducedMotion();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const routeRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: routeRef,
    offset: ["start 60%", "end 60%"],
  });

  if (!days.length) return null;

  return (
    <section id="schedule" tabIndex={-1} className="chronicle" aria-labelledby="schedule-heading">
      <ParallaxBackground reduced={reduced} />
      <PetalWind disabled={reduced} />

      <div className="chronicle-content">
        <header className="chronicle-heading">
          <div>
            <p className="chronicle-label">Electrothon 9.0</p>
            <motion.h2
              id="schedule-heading"
              initial={reduced ? false : { opacity: 0.55, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: reduced ? 0 : 0.44, ease: EASE_OUT }}
            >
              Run of <span>Show</span>
            </motion.h2>
            <p className="chronicle-theme">Kintsugi of Paragons</p>
          </div>
          <nav className="chronicle-days" aria-label="Jump to a schedule day">
            <p className="chronicle-label">Sample agenda · IST</p>
            {days.map((day, index) => (
              <a key={index} href={`#schedule-day-${index + 1}`}>
                <span>{day.label}</span>
                <span>{day.events.length} events <span aria-hidden="true">↘</span></span>
              </a>
            ))}
          </nav>
        </header>

        <div className="chronicle-track" ref={routeRef}>
          <ChronicleRoute track={routeRef} progress={scrollYProgress} reduced={reduced} />

          {days.map((day, dayIndex) => {
            const dayId = `schedule-day-${dayIndex + 1}`;
            return (
              <section key={dayId} aria-labelledby={dayId} className="chronicle-chapter">
                <header className="chronicle-day-head">
                  <span className="chronicle-seal" data-route-waypoint aria-hidden="true">
                    {String(dayIndex + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 id={dayId}>{day.title || day.label}</h3>
                    {day.blurb && <p>{day.blurb}</p>}
                  </div>
                </header>
                <ol className="chronicle-events">
                  {day.events.map((event, index) => {
                    const key = `${dayId}-${index}`;
                    return (
                      <li key={key} className="chronicle-event" data-indent={index % 2 === 1}>
                        <span className="chronicle-stop" data-route-waypoint aria-hidden="true" />
                        <motion.div
                          className="chronicle-card-entry"
                          initial={reduced ? false : { opacity: 0.48, y: 14 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "0px 0px 36px 0px", amount: 0.1 }}
                          transition={{ duration: reduced ? 0 : 0.28, ease: EASE_OUT }}
                        >
                          <EventCard
                            event={event}
                            open={openKey === key}
                            onToggle={() => setOpenKey((current) => current === key ? null : key)}
                            reduced={reduced}
                          />
                        </motion.div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}

          <div className="chronicle-end" aria-hidden="true">
            <span data-route-waypoint><span /></span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================== */
/*  Card: zoom + ink spill + scroll                                    */
/* ================================================================== */
const BASE = 50; // radius (px) of the ink blob at scale 1

type Drop = { x: number; y: number; size: number; delay: number };

function makeDrops(x: number, y: number): Drop[] {
  return Array.from({ length: 6 }, () => {
    const a = Math.random() * Math.PI * 2;
    const d = 22 + Math.random() * 80;
    return {
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d,
      size: 6 + Math.random() * 12,
      delay: Math.random() * 0.045,
    };
  });
}

function HeaderContent({
  event,
  open,
  ink = false,
}: {
  event: ShowEvent;
  open: boolean;
  ink?: boolean;
}) {
  return (
    <div className="chronicle-card-header">
      <div>
        <p className="chronicle-card-time" style={{ color: ink ? C.inkGoldText : C.goldText }}>
          {event.time}
        </p>
        <h4
          className="chronicle-card-title"
          style={{ color: ink ? C.inkText : C.cream }}
        >
          {event.title}
        </h4>
        <p className="chronicle-card-meta" style={{ color: ink ? C.inkTextSoft : C.creamSoft }}>
          <span>{event.tag}</span>
          {event.venue && <span>{event.venue}</span>}
        </p>
      </div>
      <span
        className="mt-2 shrink-0"
        style={{
          color: ink ? C.inkText : C.creamSoft,
          transform: open ? "rotate(180deg)" : "none",
        transition: "transform 180ms ease-out",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </div>
  );
}

function EventCard({
  event,
  open,
  onToggle,
  reduced,
}: {
  event: ShowEvent;
  open: boolean;
  onToggle: () => void;
  reduced: boolean;
}) {
  const detailsId = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const r = useMotionValue(0); // current ink radius
  const ox = useMotionValue(0); // splash origin
  const oy = useMotionValue(0);
  const [inkOn, setInkOn] = useState(false);
  const [drops, setDrops] = useState<Drop[]>([]);
  const ctrl = useRef<{ stop: () => void } | null>(null);

  useEffect(() => () => ctrl.current?.stop(), []);

  const blobScale = useTransform(r, (v) => v / BASE);
  const dropOpacity = useTransform(r, [0, BASE], [0, 1]);
  // The navy text copy is revealed by a (slightly smaller) circle that tracks the ink
  const clip = useTransform([r, ox, oy], (latest) => {
    const [rv, x, y] = latest as number[];
    return `circle(${rv * 0.86}px at ${x}px ${y}px)`;
  });

  const enter = (ev: React.PointerEvent) => {
    if (reduced || ev.pointerType !== "mouse" || !btnRef.current) return;
    const btn = btnRef.current;
    const rect = btn.getBoundingClientRect();
    const k = rect.width / btn.offsetWidth || 1; // compensate for hover zoom
    const x = (ev.clientX - rect.left) / k;
    const y = (ev.clientY - rect.top) / k;
    const farthestCorner = Math.hypot(
      Math.max(x, btn.offsetWidth - x),
      Math.max(y, btn.offsetHeight - y),
    );
    const maxR = (farthestCorner + 8) / 0.86;

    ctrl.current?.stop();
    if (!inkOn || r.get() < 1) {
      ox.set(x);
      oy.set(y);
      setDrops(makeDrops(x, y));
    }
    setInkOn(true);
    ctrl.current = animate(r, maxR, { duration: 0.34, ease: EASE_OUT });
  };

  const leave = () => {
    if (!inkOn) return;
    ctrl.current?.stop();
    ctrl.current = animate(r, 0, {
      duration: 0.22,
      ease: EASE_OUT,
      onComplete: () => setInkOn(false),
    });
  };

  return (
    <motion.div
      whileHover={reduced ? undefined : { scale: 1.02 }}
      transition={{ type: "spring", stiffness: 420, damping: 24, mass: 0.42 }}
      className="chronicle-card"
      style={{ backgroundColor: C.card }}
    >
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={onToggle}
        onPointerEnter={enter}
        onPointerLeave={leave}
        className="chronicle-card-trigger"
      >
        <HeaderContent event={event} open={open} />

        {inkOn && (
          <>
            {/* Soft ink shape and droplets rendered without SVG filters */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
            >
              <motion.div
                className="absolute"
                style={{
                  borderRadius: "44% 56% 48% 52% / 55% 43% 57% 45%",
                  left: -BASE,
                  top: -BASE,
                  width: BASE * 2,
                  height: BASE * 2,
                  x: ox,
                  y: oy,
                  scale: blobScale,
                  background: C.ink,
                }}
              />
              {drops.map((d, i) => (
                <motion.span
                  key={i}
                  className="absolute rounded-full"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: d.delay, duration: 0.16, ease: EASE_OUT }}
                  style={{
                    left: d.x - d.size / 2,
                    top: d.y - d.size / 2,
                    width: d.size,
                    height: d.size,
                    background: C.ink,
                    opacity: dropOpacity,
                  }}
                />
              ))}
            </div>

            {/* same text in the contrasting colour, only visible where the ink is */}
            <motion.div
              aria-hidden
              className="chronicle-ink-copy pointer-events-none absolute inset-0"
              style={{ clipPath: clip }}
            >
              <HeaderContent event={event} open={open} ink />
            </motion.div>
          </>
        )}
      </button>

      <div id={detailsId}>
        <AnimatePresence initial={false}>
          {open && <ScrollOut event={event} reduced={reduced} />}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ================================================================== */
/*  Unrolling scroll                                                   */
/* ================================================================== */
function Roller() {
  return (
    <div
      aria-hidden
      className="relative h-3.5 rounded-full"
      style={{
        background: "linear-gradient(to bottom, #5a3b25, #8a5e3b 45%, #3d2616)",
        boxShadow: "0 2px 6px rgba(0,0,0,0.45)",
      }}
    >
      <span className="absolute -left-1 top-1/2 h-5 w-2.5 -translate-y-1/2 rounded-sm" style={{ background: C.gold }} />
      <span className="absolute -right-1 top-1/2 h-5 w-2.5 -translate-y-1/2 rounded-sm" style={{ background: C.gold }} />
    </div>
  );
}

function ScrollOut({ event, reduced }: { event: ShowEvent; reduced: boolean }) {
  return (
    <motion.div
      initial={reduced ? false : { height: 0, opacity: 0 }}
      animate={{
        height: "auto",
        opacity: 1,
        transition: {
          height: { duration: reduced ? 0 : 0.32, ease: EASE_OUT },
          opacity: { duration: reduced ? 0 : 0.12, ease: EASE_OUT },
        },
      }}
      exit={{
        height: 0,
        opacity: 0,
        transition: { duration: reduced ? 0 : 0.2, ease: EASE_IN },
      }}
      className="relative overflow-hidden px-4 md:px-6"
    >
      <Roller />
      <div
        className="relative mx-3 mb-6"
        style={{
          background:
            "linear-gradient(to right, rgba(0,0,0,0.12), transparent 7%, transparent 93%, rgba(0,0,0,0.12)), linear-gradient(#F0E6CF, #E6D9BC)",
        }}
      >
        <div role="region" aria-label={`${event.title} details`} className="px-6 py-6">
          {event.description && (
            <p className="font-serif text-lg leading-relaxed" style={{ color: C.inkText }}>
              {event.description}
            </p>
          )}
          {event.venue && (
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: C.inkGoldText }}>
              Venue · <span style={{ color: C.inkText }}>{event.venue}</span>
            </p>
          )}
          {event.notes && event.notes.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {event.notes.map((n) => (
                <li key={n} className="flex items-start gap-2 text-sm" style={{ color: C.inkTextSoft }}>
                  <span className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rotate-45" style={{ background: C.gold }} />
                  {n}
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* soft curl shading at the top and bottom of the paper */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-4" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.18), transparent)" }} />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-4" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.18), transparent)" }} />
      </div>
      <div className="pointer-events-none absolute inset-x-4 bottom-3 md:inset-x-6">
        <Roller />
      </div>
    </motion.div>
  );
}

/* ================================================================== */
/*  Cherry-blossom wind layer                                          */
/*  A viewport-sized sticky canvas, so petals travel with you down the */
/*  whole section. Scrolling = gust of wind + parallax.                */
/* ================================================================== */
function PetalWind({ disabled }: { disabled: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (disabled) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    type Petal = {
      x: number; y: number; size: number; depth: number;
      rot: number; spin: number; flip: number; flipSpeed: number;
      vx: number; fall: number; phase: number; alpha: number; color: string;
    };

    const COLORS = ["#F6C9D4", "#F1ADC0", "#FADDE4", "#EBA0B5"];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    let w = 0, h = 0, dpr = 1;
    let raf = 0, running = false, last = 0;
    let lastScroll = window.scrollY;
    let scrollVelocity = 0;
    let visible = false;
    const shape = new Path2D();
    shape.moveTo(0, -1);
    shape.bezierCurveTo(0.95, -0.7, 0.8, 0.65, 0, 1);
    shape.bezierCurveTo(-0.8, 0.65, -0.95, -0.7, 0, -1);
    shape.closePath();
    const petals: Petal[] = [];

    const spawn = (anywhere: boolean): Petal => {
      const depth = rand(0.5, 1.3);
      return {
        x: rand(-80, w),
        y: anywhere ? rand(0, h) : rand(-60, -10),
        size: rand(5, 9) * depth,
        depth,
        rot: rand(0, Math.PI * 2),
        spin: rand(-1.6, 1.6),
        flip: rand(0, Math.PI * 2),
        flipSpeed: rand(1.5, 4),
        vx: 0,
        fall: rand(18, 42) * depth,
        phase: rand(0, Math.PI * 2),
        alpha: rand(0.55, 0.9),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    };

    const resize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === w && height === h && nextDpr === dpr) return;

      dpr = nextDpr;
      w = width;
      h = height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(28, Math.max(12, w / 55)));
      while (petals.length < target) petals.push(spawn(true));
      petals.length = Math.min(petals.length, target);
    };

    const tick = (now: number) => {
      if (!running) return;
      const elapsed = Math.max(1 / 240, (now - last) / 1000);
      const dt = Math.min(elapsed, 0.05);
      last = now;

      const sy = window.scrollY;
      const dy = sy - lastScroll;
      lastScroll = sy;

      // Filter wheel bursts before they reach the petals.
      const inputVelocity = Math.max(-2200, Math.min(2200, dy / elapsed));
      scrollVelocity += (inputVelocity - scrollVelocity) * (1 - Math.exp(-dt * 15));
      const gust = scrollVelocity * 0.23;

      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);

      for (const p of petals) {
        const breeze = 26 + 20 * Math.sin(t * 0.5 + p.y * 0.004 + p.phase);
        const targetVx = breeze + gust * p.depth * 0.6;
        p.vx += (targetVx - p.vx) * (1 - Math.exp(-dt * 8));

        p.x += (p.vx + Math.sin(t * 2 + p.phase) * 12) * dt;
        p.y += (p.fall + Math.sin(t * 1.3 + p.phase) * 8 - scrollVelocity * p.depth * 0.13) * dt;
        p.rot += p.spin * dt;
        p.flip += p.flipSpeed * dt;

        // wrap around the screen
        if (p.y > h + 30) { p.y = -20; p.x = rand(-100, w); }
        else if (p.y < -80) { p.y = h + 20; p.x = rand(0, w); }
        if (p.x > w + 40) { p.x = -30; p.y = rand(0, h); }
        else if (p.x < -120) { p.x = w + 30; p.y = rand(0, h); }

        const s = p.size;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(s * (0.35 + 0.65 * Math.abs(Math.cos(p.flip))), s);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fill(shape);
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      lastScroll = window.scrollY;
      scrollVelocity = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onVis = () => (visible && !document.hidden ? start() : stop());
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      onVis();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [disabled]);

  if (disabled) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-clip">
      <canvas ref={ref} className="sticky top-0 block h-lvh w-full" />
    </div>
  );
}
