"use client";

import { useId, useLayoutEffect, useState, type RefObject } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

type Point = { x: number; y: number };
type RouteGeometry = { width: number; height: number; points: Point[] };

const TURN = 0.54;

function trace(points: Point[]) {
  const [first, ...rest] = points;
  if (!first) return "";

  return rest.reduce((path, end, index) => {
    const start = points[index];
    const bend = (end.y - start.y) * TURN;
    return path + ` C ${start.x},${start.y + bend} ${end.x},${end.y - bend} ${end.x},${end.y}`;
  }, `M ${first.x},${first.y}`);
}

function xAtHeight(points: Point[], y: number) {
  const first = points[0];
  if (!first || y <= first.y) return first?.x ?? 0;
  const endIndex = points.findIndex((point) => point.y >= y);
  if (endIndex === -1) return points[points.length - 1].x;

  const start = points[endIndex - 1];
  const end = points[endIndex];
  const target = (y - start.y) / (end.y - start.y);
  // The same cubic as the SVG: solve its vertical component for the marker.
  let low = 0;
  let high = 1;
  for (let step = 0; step < 10; step++) {
    const t = (low + high) / 2;
    const k = 1 - t;
    const curveY = 3 * k * k * t * TURN + 3 * k * t * t * (1 - TURN) + t ** 3;
    if (curveY < target) low = t;
    else high = t;
  }
  const t = (low + high) / 2;
  return start.x + (end.x - start.x) * t * t * (3 - 2 * t);
}

export default function ChronicleRoute({
  track,
  progress,
  reduced,
}: {
  track: RefObject<HTMLDivElement | null>;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const clipId = useId();
  const [geometry, setGeometry] = useState<RouteGeometry>({ width: 0, height: 0, points: [] });
  const { width, height, points } = geometry;
  const path = trace(points);
  const drawnY = useTransform(progress, (p) => p * height);
  const tipX = useTransform(drawnY, (y) => xAtHeight(points, y));
  const tipOpacity = useTransform(drawnY, (y) =>
    points.length > 1 && y > points[0].y && y < points[points.length - 1].y ? 1 : 0,
  );

  useLayoutEffect(() => {
    const element = track.current;
    if (!element) return;
    let frame = 0;
    const measure = () => {
      const bounds = element.getBoundingClientRect();
      const markers = element.querySelectorAll<HTMLElement>("[data-route-waypoint]");
      setGeometry({
        width: bounds.width,
        height: bounds.height,
        points: Array.from(markers, (marker) => {
          const box = marker.getBoundingClientRect();
          return {
            x: box.left - bounds.left + box.width / 2,
            y: box.top - bounds.top + box.height / 2,
          };
        }),
      });
    };
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    measure();
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [track]);

  if (points.length < 2 || width <= 0 || height <= 0) return null;

  return (
    <svg className="chronicle-route" aria-hidden="true" viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
      <defs>
        <clipPath id={clipId}>
          <motion.rect x={0} y={0} width={width} style={{ height: drawnY }} />
        </clipPath>
      </defs>
      <path className="chronicle-route-ahead" d={path} />
      <path className="chronicle-route-drawn" d={path} clipPath={reduced ? undefined : `url(#${clipId})`} />
      {!reduced && (
        <motion.circle className="chronicle-route-tip" r={6} style={{ cx: tipX, cy: drawnY, opacity: tipOpacity }} />
      )}
    </svg>
  );
}
