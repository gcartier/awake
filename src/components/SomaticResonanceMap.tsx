"use client";

import React, { useState } from "react";
import { BODY_REGIONS } from "@/lib/inquiry-library";

interface SomaticResonanceMapProps {
  onSelectRegionPrompt: (prompt: string) => void;
}

const REGION_PROMPTS: Record<string, string[]> = {
  whole: [
    "Notice that sensation does not have edges. Where does the body end and the room begin?",
    "Rest as the open space in which all physical vibrations are dancing.",
  ],
  throat: [
    "Feel the subtle tension in the throat and jaw. Can it simply tighten without any story about why?",
    "What truth or unspoken expression is resting behind this tightness?",
  ],
  chest: [
    "Place a gentle hand on the center of the chest. Breathe directly into the tightness.",
    "Can the heart break open to whatever tenderness or grief is visiting right now?",
  ],
  solar: [
    "Feel the tension of efforting or controlling in the stomach. Who is trying so hard?",
    "Allow the belly and diaphragm to soften outward. Let gravity hold you.",
  ],
  belly: [
    "Drop awareness down beneath thoughts, down to the heavy, calm foundation of the pelvis.",
    "Notice the steady support of the chair and the ground beneath you.",
  ],
};

export function SomaticResonanceMap({ onSelectRegionPrompt }: SomaticResonanceMapProps) {
  const [selectedRegion, setSelectedRegion] = useState<string>("chest");

  const prompts = REGION_PROMPTS[selectedRegion] || REGION_PROMPTS.chest;

  return (
    <div className="w-full max-w-3xl mx-auto mt-12 p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-line)]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif text-lg text-[var(--text-main)] font-normal">
            Somatic Resonance Map
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Tune directly into where contraction or sensation is speaking in the physical body.
          </p>
        </div>
      </div>

      {/* Region selector buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-6">
        {BODY_REGIONS.map((region) => {
          const isActive = selectedRegion === region.id;
          return (
            <button
              key={region.id}
              onClick={() => setSelectedRegion(region.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isActive
                  ? "bg-[var(--moss-quiet)]/15 border-[var(--moss-quiet)] text-[var(--text-main)] shadow-sm"
                  : "bg-[var(--bg-input)] border-[var(--border-line)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--border-glow)]"
              }`}
            >
              <div className="text-xs font-medium text-[var(--text-main)]">
                {region.name}
              </div>
              <div className="text-[10px] text-[var(--text-muted)] mt-0.5 truncate">
                {region.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Prompts for the Selected Region */}
      <div className="space-y-3 pt-2">
        {prompts.map((prompt, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-line)] flex items-start justify-between gap-4 group hover:border-[var(--border-glow)] transition-colors"
          >
            <p className="font-serif text-sm italic text-[var(--text-main)] leading-relaxed">
              &ldquo;{prompt}&rdquo;
            </p>
            <button
              onClick={() => onSelectRegionPrompt(prompt)}
              className="text-xs text-[var(--text-muted)] group-hover:text-[var(--amber-soft)] transition-colors shrink-0 cursor-pointer"
            >
              Take to Session &rarr;
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
