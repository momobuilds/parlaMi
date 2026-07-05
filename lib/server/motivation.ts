import { RoastLevel } from "@prisma/client";

const completeLines = [
  "Bravo. That is one more brick in the speaking wall.",
  "Clean work. Your future Italian self just nodded approvingly.",
  "Another rep done. Fluency likes boring consistency."
];

const skipped: Record<RoastLevel, string[]> = {
  gentle: [
    "Italian waited politely today. It will still be there tomorrow.",
    "A small miss, not a drama. Come back for ten minutes and restart the rhythm.",
    "Even espresso gets cold. Warm it up again with one tiny session."
  ],
  funny: [
    "Your Italian called. It says you've been ghosting it.",
    "You skipped Italian today. Somewhere a verb is crying.",
    "The prepositions held a meeting and decided they miss you."
  ],
  savage: [
    "Your streak tripped over an infinitive and stayed down. Revive it.",
    "Italian is not avoiding you. You are doing all the work there.",
    "A cashier somewhere was ready for your perfect vorrei. Tragic."
  ]
};

export function motivationLine(opts: { completedToday: boolean; roastLevel: RoastLevel; currentStreak: number }) {
  if (opts.completedToday) return completeLines[opts.currentStreak % completeLines.length];
  const lines = skipped[opts.roastLevel] ?? skipped.funny;
  return lines[opts.currentStreak % lines.length];
}
