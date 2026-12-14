import {
  SmileyIcon,
  SmileySadIcon,
  SmileyAngryIcon,
  SmileyNervousIcon,
  SmileyWinkIcon,
} from "@phosphor-icons/react";

// Mood is the board's colour system: every note takes the paper colour of its mood.
export const MOODS = [
  { key: "happy", label: "Happy", Icon: SmileyIcon, paper: "var(--color-paper-happy)" },
  { key: "sad", label: "Sad", Icon: SmileySadIcon, paper: "var(--color-paper-sad)" },
  { key: "angry", label: "Angry", Icon: SmileyAngryIcon, paper: "var(--color-paper-angry)" },
  { key: "confused", label: "Confused", Icon: SmileyNervousIcon, paper: "var(--color-paper-confused)" },
  { key: "excited", label: "Excited", Icon: SmileyWinkIcon, paper: "var(--color-paper-excited)" },
];

export const MOOD_BY_KEY = Object.fromEntries(MOODS.map((m) => [m.key, m]));

export function moodOf(key) {
  return MOOD_BY_KEY[key] ?? MOOD_BY_KEY.confused;
}
