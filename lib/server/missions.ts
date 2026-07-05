import { Prisma } from "@prisma/client";
import type { CoachMission } from "@/lib/types";
import { todayStart } from "@/lib/server/dates";
import { prisma } from "@/lib/server/prisma";

const missionBank: CoachMission[] = [
  {
    title: "Cashier warm-up",
    mission: "Buy one small item and say the full interaction in Italian: greeting, request, thanks, goodbye.",
    requiredPattern: "Vorrei...",
    usefulPhrases: ["Buongiorno.", "Vorrei questo, per favore.", "Pago con carta.", "Grazie, buona giornata."],
    vocabulary: [
      { italian: "la busta", english: "bag" },
      { italian: "lo scontrino", english: "receipt" }
    ],
    generatedFrom: { focus: "service interaction", level: "A1/A2" }
  },
  {
    title: "Directions rep",
    mission: "Ask someone where you can find a place nearby, even if you already know the answer.",
    requiredPattern: "Dove posso...?",
    usefulPhrases: ["Scusi, dove posso trovare...?", "È lontano?", "Grazie mille."],
    vocabulary: [
      { italian: "vicino", english: "nearby" },
      { italian: "lontano", english: "far" }
    ],
    generatedFrom: { focus: "directions", level: "A2" }
  },
  {
    title: "Use ci once",
    mission: "Mention a place, then refer back to it with ci in a second sentence.",
    requiredPattern: "Ci vado / ci torno",
    usefulPhrases: ["Vado al mercato.", "Ci vado dopo lezione.", "Ci torno domani."],
    vocabulary: [
      { italian: "il mercato", english: "market" },
      { italian: "dopo lezione", english: "after class" }
    ],
    generatedFrom: { focus: "ci", level: "A2" }
  },
  {
    title: "Past-tense postcard",
    mission: "Tell your teacher or classmate one thing you did yesterday using passato prossimo.",
    requiredPattern: "Ieri ho... / sono andato/a...",
    usefulPhrases: ["Ieri ho studiato.", "Sono andato al supermercato.", "Poi ho cucinato."],
    vocabulary: [
      { italian: "ieri", english: "yesterday" },
      { italian: "poi", english: "then" }
    ],
    generatedFrom: { focus: "passato prossimo", level: "A2" }
  },
  {
    title: "Quantity with ne",
    mission: "When buying or choosing something, answer a quantity question with ne.",
    requiredPattern: "Ne prendo...",
    usefulPhrases: ["Quanti ne vuole?", "Ne prendo due.", "Non ne ho bisogno."],
    vocabulary: [
      { italian: "quanto/quanti", english: "how much/how many" },
      { italian: "prendere", english: "to take" }
    ],
    generatedFrom: { focus: "ne", level: "A2" }
  }
];

export async function ensureTodayMission(userId: string) {
  const date = todayStart();
  const existing = await prisma.mission.findUnique({ where: { userId_date: { userId, date } } });
  if (existing) return existing;

  const weakest = await prisma.grammarConcept.findFirst({
    where: { userId },
    orderBy: [{ mastery: "asc" }, { priority: "desc" }]
  });

  const topicMission =
    weakest?.slug === "ci-place"
      ? missionBank[2]
      : weakest?.slug === "ne-quantity"
        ? missionBank[4]
        : weakest?.slug === "passato-prossimo"
          ? missionBank[3]
          : missionBank[date.getDate() % missionBank.length];

  return prisma.mission.create({
    data: {
      userId,
      date,
      title: topicMission.title,
      mission: topicMission.mission,
      requiredPattern: topicMission.requiredPattern,
      usefulPhrases: topicMission.usefulPhrases as Prisma.InputJsonValue,
      vocabulary: topicMission.vocabulary as Prisma.InputJsonValue,
      generatedFrom: { ...topicMission.generatedFrom, weakestTopic: weakest?.slug ?? null } as Prisma.InputJsonValue
    }
  });
}
