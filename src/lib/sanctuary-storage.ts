export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Session {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  landscapeIds: string[];
  landscapeId?: string | null;
  messages: Message[];
}

export function parseSessionTimestamp(dateStr?: string, fallbackId?: string): Date | null {
  if (dateStr) {
    if (/^\d{1,2}:\d{2}(:\d{2})?(\s?[APap][Mm])?$/.test(dateStr.trim())) {
      // It's only a time string without date
    } else {
      const parsed = new Date(dateStr);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
  }

  if (fallbackId) {
    const match = fallbackId.match(/(\d{10,13})/);
    if (match) {
      const ms = match[1].length === 10 ? parseInt(match[1], 10) * 1000 : parseInt(match[1], 10);
      const parsed = new Date(ms);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
  }

  return null;
}

export function getSessionTime(session: Session): number {
  const parsed =
    parseSessionTimestamp(session.createdAt, session.id) ||
    parseSessionTimestamp(session.updatedAt, session.id);
  return parsed ? parsed.getTime() : 0;
}

export function formatSessionDate(session: Session): string {
  const parsed =
    parseSessionTimestamp(session.createdAt, session.id) ||
    parseSessionTimestamp(session.updatedAt, session.id);

  if (!parsed) {
    return session.createdAt || session.updatedAt || "";
  }

  const now = new Date();
  const isToday =
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate();

  if (isToday) {
    return parsed.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  // Always format as Month + Day (no year)
  return parsed.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function sortSessionsNewestFirst(sessions: Session[]): Session[] {
  return [...sessions].sort((a, b) => getSessionTime(b) - getSessionTime(a));
}

export interface LandscapeProfile {
  id: string;
  name: string;
  filename: string;
  content: string;
}

export interface SanctuarySettings {
  apiKey: string;
  model: string;
}

const DEFAULT_GUILLAUME_LANDSCAPE = `# Guillaume's Somatic & Emotional Landscape

## Childhood & Family Dynamics
- Deep emotional sensitivity from an early age; feeling the unspoken currents in the room.
- Early burden of having to figure things out independently; self-reliance as an armor.
- Strong internal drive for craftsmanship, beauty, and perfection as a haven of safety.

## Core Wounds & Protective Strategies
- **The Vigilant Manager:** A part that stays on high alert, analyzing situations and anticipating pitfalls to prevent chaos or disappointment.
- **The Shadow of Unworthiness:** Subtle, deep-seated sensation that rest or ease must be earned through monumental effort.
- **Vulnerability Guarding:** Hesitance to fully collapse into being held or supported without keeping one eye open.

## Somatic Hotspots
- **Chest & Heart Center:** Tightness, grief, or a shield-like density when tender feelings or rejection arise.
- **Throat & Jaw:** Holding back deep expression or frustration; swallowing tension.
- **Solar Plexus:** Pressure cooker sensation when feeling controlled or when the manager is exhausted.

## Intentions in Inquiry
- Welcoming contractions without trying to fix, spiritualize, or analyze them.
- Leaning into somatic sensations as pure vibrating life energy.
- Recognizing the boundless, unhurried awareness in which all sensations appear.`;

const DEFAULT_BARBARA_LANDSCAPE = `# Barbara's Somatic & Emotional Landscape

## Childhood & Core Roots
- Deep intuitive attunement; navigating boundaries between self and others.
- Early feelings around belonging, being truly seen, and emotional safety.

## Core Emotional Knots
- Tension between deep connection and self-protection.
- Patterns of holding space for others while keeping one's own tender core hidden.

## Somatic Hotspots
- **Heart & Diaphragm:** Fluttering or breath restriction when emotional exposure happens.
- **Throat:** Speaking the raw, unfiltered truth without softening it for others.

## Intentions in Inquiry
- Gentle welcoming of the tender child parts.
- Resting as stillness without needing to perform.`;

export const INITIAL_LANDSCAPES: LandscapeProfile[] = [
  {
    id: "guillaume",
    name: "Guillaume",
    filename: "guillaume.md",
    content: DEFAULT_GUILLAUME_LANDSCAPE,
  },
  {
    id: "barbara",
    name: "Barbara",
    filename: "barbara.md",
    content: DEFAULT_BARBARA_LANDSCAPE,
  },
];

export const INITIAL_SETTINGS: SanctuarySettings = {
  apiKey: "",
  model: "gemini-3.8-flash",
};
