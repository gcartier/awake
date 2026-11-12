export interface InquiryItem {
  id: string;
  category: "direct-pointing" | "somatic-welcoming" | "shadow-work";
  title: string;
  pointing: string;
  somaticInvitation: string;
  deepeningQuestion: string;
  bodyRegion?: "throat" | "chest" | "solar" | "belly" | "whole";
}

export const INQUIRIES: InquiryItem[] = [
  {
    id: "looker-1",
    category: "direct-pointing",
    title: "Looking for the Looker",
    pointing: "Turn attention 180 degrees backward toward what is looking right now.",
    somaticInvitation: "Notice if the sense of 'me' feels located behind the eyes or inside the head. What happens when you relax the muscles behind the eyes?",
    deepeningQuestion: "Can you find a boundary between the seer and the seen, or is there only seeing?",
    bodyRegion: "whole",
  },
  {
    id: "before-thought-1",
    category: "direct-pointing",
    title: "Before the Next Thought",
    pointing: "Wait for the very next thought to arise, exactly like a cat watching a mouse hole.",
    somaticInvitation: "Feel the alert, effortless stillness in the body as you wait.",
    deepeningQuestion: "In this moment before thought arrives, is anything missing?",
    bodyRegion: "whole",
  },
  {
    id: "somatic-chest-1",
    category: "somatic-welcoming",
    title: "Welcoming the Contraction",
    pointing: "Instead of trying to relax the tightness in the chest, lean gently into it. Welcome it like a long-lost friend.",
    somaticInvitation: "Can the contraction be 100% allowed to be tight, without trying to soften or dissolve it?",
    deepeningQuestion: "If this tightness does not have to change, what does it feel like purely as raw, vibrating energy?",
    bodyRegion: "chest",
  },
  {
    id: "somatic-throat-1",
    category: "somatic-welcoming",
    title: "The Unspoken Presence",
    pointing: "Bring gentle awareness to the throat, vocal cords, and jaw.",
    somaticInvitation: "Notice any holding, tightening, or desire to swallow down emotion.",
    deepeningQuestion: "What is the sensation in the throat asking to express or reveal?",
    bodyRegion: "throat",
  },
  {
    id: "somatic-belly-1",
    category: "somatic-welcoming",
    title: "The Primordial Anchor",
    pointing: "Drop awareness down from the head directly into the physical weight of the lower abdomen.",
    somaticInvitation: "Feel the rising and falling of breath in the belly without guiding or controlling it.",
    deepeningQuestion: "Can the earth hold the entire weight of your body right now?",
    bodyRegion: "belly",
  },
  {
    id: "shadow-control-1",
    category: "shadow-work",
    title: "The Manager's Exhaustion",
    pointing: "Notice the part of you that is trying to 'do' the awakening or 'get it right'.",
    somaticInvitation: "Locate the subtle tension of effort in the forehead, solar plexus, or shoulders.",
    deepeningQuestion: "Can you thank the one trying so hard to control reality, and ask it: What are you afraid would happen if you rested for just thirty seconds?",
    bodyRegion: "solar",
  },
  {
    id: "shadow-unworthiness-1",
    category: "shadow-work",
    title: "The Unwelcome Guest",
    pointing: "Notice any subtle belief that you are not ready, not worthy, or uniquely broken.",
    somaticInvitation: "Where does this feeling live in the body? Touch that area with a gentle, compassionate hand.",
    deepeningQuestion: "Can you sit with this sensation without agreeing with the story or pushing it away?",
    bodyRegion: "chest",
  },
  {
    id: "sound-silence-1",
    category: "direct-pointing",
    title: "The Sound of Silence",
    pointing: "Listen to the ambient room sound or silence around you.",
    somaticInvitation: "Notice where hearing occurs. Is sound arriving at the ear, or is awareness extending to include the sound?",
    deepeningQuestion: "Does hearing have a center, or is everything appearing within this boundless openness?",
    bodyRegion: "whole",
  },
];

export const BODY_REGIONS = [
  { id: "whole", name: "Whole Field", label: "Open Awareness" },
  { id: "throat", name: "Throat & Jaw", label: "Truth & Holding" },
  { id: "chest", name: "Heart & Chest", label: "Grief & Welcoming" },
  { id: "solar", name: "Solar Plexus", label: "Control & Effort" },
  { id: "belly", name: "Lower Belly", label: "Ground & Safety" },
] as const;
