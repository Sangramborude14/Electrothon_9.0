"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function ParallaxBackground({ reduced = false }: { reduced?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const photoY = useTransform(scrollYProgress, [0, 1], ["5vh", "-9vh"]);
  const mistX = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-clip">
      <div className="sticky top-0 h-lvh w-full overflow-clip bg-[#070b18]">
        <motion.div
          className="relative h-full w-full"
          style={{ transformOrigin: "32% 32%", scale: 1.24, y: reduced ? 0 : photoY }}
        >
          <Image
            src="/images/run-of-show-bg.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[42%_38%]"
          />
        </motion.div>
        <motion.div
          className="absolute inset-y-0 inset-x-[-10%]"
          style={{
            x: reduced ? 0 : mistX,
            background: "radial-gradient(ellipse 55% 15% at 60% 64%, #b2c4e524, transparent)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 60% at 50% 44%, #0b102057, #070b18b8), linear-gradient(180deg, #080e1a85, #0b102047 38%, #080c18ad)",
          }}
        />
      </div>
    </div>
  );
}
