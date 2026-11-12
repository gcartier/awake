"use client";

import React, { useState, useEffect } from "react";

export function BreathSphere() {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<"Inhale" | "Hold" | "Exhale" | "Rest">("Inhale");

  useEffect(() => {
    if (!active) return;
    const cycle = [
      { text: "Inhale" as const, duration: 4000 },
      { text: "Hold gently" as const, duration: 3000 },
      { text: "Exhale" as const, duration: 5000 },
      { text: "Rest" as const, duration: 2000 },
    ];

    let currentStep = 0;
    const runCycle = () => {
      setPhase(cycle[currentStep].text);
      const timer = setTimeout(() => {
        currentStep = (currentStep + 1) % cycle.length;
        runCycle();
      }, cycle[currentStep].duration);
      return timer;
    };

    const timer = runCycle();
    return () => clearTimeout(timer);
  }, [active]);

  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
      {active && (
        <div className="px-4 py-2 rounded-full bg-[var(--bg-card)]/90 backdrop-blur-md border border-[var(--border-line)] text-xs text-[var(--amber-soft)] font-serif italic animate-fade-in shadow-xl">
          {phase}...
        </div>
      )}

      <button
        onClick={() => setActive(!active)}
        className="relative group p-3 rounded-full bg-[var(--bg-card)] border border-[var(--border-line)] hover:border-[var(--amber-glow)] transition-all cursor-pointer shadow-lg"
        title="Toggle Somatic Breath Pacer"
      >
        <div
          className={`w-6 h-6 rounded-full bg-gradient-to-tr from-[var(--amber-glow)] to-[var(--rose-dusk)] opacity-80 ${
            active ? "animate-breath" : "group-hover:scale-110"
          } transition-transform duration-500`}
        />
      </button>
    </div>
  );
}
