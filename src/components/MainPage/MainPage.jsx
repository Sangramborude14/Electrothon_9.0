"use client";
import { useEffect, useRef } from "react";
import Navbar from "./Navbar";
import Hero from "./Hero";
import About from "./About";
import Atmosphere from "./Atmosphere";
import MotionLab from "./MotionLab";
import RunOfShow from "../RunOfShow/RunOfShow";
import { makeScope } from "./effects/scope";
import { startShrine } from "./effects/shrine";
import { startTransition } from "./effects/transition";
import { startCourtyard } from "./effects/courtyard";
import "./journey.css";

export default function MainPage() {
  const root = useRef(null);
  const runtime = useRef({ progress: 0, navigate: null, cancel: null });

  useEffect(() => {
    const scope = makeScope(root.current);
    const state = runtime.current;
    state.progress = 0;
    try {
      startShrine(scope, state);
      startTransition(scope, state);
      startCourtyard(scope, state);
    } catch (error) {
      console.error("Electrothon renderer initialisation failed", error);
    }
    return () => scope.cleanup();
  }, []);

  return (
    <div ref={root} className="electrothon-journey">
      <main>
        <div className="journey" id="journey">
          <div className="hero" id="hero">
            <span id="home" />
            <Atmosphere />
            <Navbar
              navigate={(end) => runtime.current.navigate?.(end)}
              onCancelNavigate={() => runtime.current.cancel?.()}
            />
            <Hero />
            <About />
            <MotionLab />
          </div>
        </div>
        <RunOfShow />
      </main>
    </div>
  );
}
