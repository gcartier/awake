"use client";

import React, { useState } from "react";
import { SanctuarySettings } from "@/lib/sanctuary-storage";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SanctuarySettings;
  onSaveSettings: (settings: SanctuarySettings) => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
}: SettingsModalProps) {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({ apiKey: apiKey.trim(), model });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-[var(--bg-card)] border border-[var(--border-line)] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-line)]">
          <h2 className="font-serif text-base text-[var(--text-main)] font-normal">
            Sanctuary Engine Settings
          </h2>
          <button
            onClick={onClose}
            className="text-lg text-[var(--text-muted)] hover:text-[var(--text-main)] p-1.5 hover:bg-[var(--bg-input)] rounded-lg transition-colors cursor-pointer leading-none"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              Google Gemini API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy... (or leave blank if set in .env.local)"
              className="w-full p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-line)] focus:border-[var(--border-glow)] outline-none text-xs text-[var(--text-main)] placeholder-[var(--text-faint)] font-mono transition-colors"
            />
            <p className="text-[10px] text-[var(--text-faint)] mt-1">
              Your key stays strictly private in your browser or local server environment.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-muted)] mb-1.5">
              AI Presence Model
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-line)] focus:border-[var(--border-glow)] outline-none text-xs text-[var(--text-main)] transition-colors cursor-pointer"
            >
              <option value="gemini-3.8-flash">Gemini 3.8 Flash (Your Sovereign Sanctuary Model)</option>
              <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
              <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
              <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
              <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
            </select>
            <p className="text-[10px] text-[var(--text-faint)] mt-1">
              Flash models provide immediate intuitive resonance without heavy analytical overthinking.
            </p>
          </div>

          <div className="pt-3 border-t border-[var(--border-line)] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[var(--amber-glow)] hover:bg-[var(--amber-soft)] text-[#161412] text-xs font-medium transition-all cursor-pointer shadow-sm"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
