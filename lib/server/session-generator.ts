import { Prisma } from "@prisma/client";
import type { DailySegment } from "@/lib/types";
import { todayStart } from "@/lib/server/dates";
import { ensureTodayMission } from "@/lib/server/missions";
import { prisma } from "@/lib/server/prisma";

function toJson(value: unknown) {
  return value as Prisma.InputJsonValue;
}

export async function ensureTodaySession(userId: string) {
  const date = todayStart();
  const existing = await prisma.studySession.findUnique({
    where: { userId_date: { userId, date } },
    include: { dailySession: true }
  });
  if (existing) return existing;

  const [dueReviews, weakestGrammar, mistakes, mission] = await Promise.all([
    prisma.reviewItem.findMany({
      where: { userId, dueAt: { lte: new Date() } },
      include: { grammarConcept: true, vocabularyChunk: true, mistake: true },
      orderBy: { dueAt: "asc" },
      take: 6
    }),
    prisma.grammarConcept.findMany({
      where: { userId },
      orderBy: [{ mastery: "asc" }, { priority: "desc" }],
      take: 3
    }),
    prisma.mistake.findMany({
      where: { userId, mastered: false },
      orderBy: [{ difficulty: "desc" }, { createdAt: "desc" }],
      take: 4
    }),
    ensureTodayMission(userId)
  ]);

  const grammarFocus = weakestGrammar[0];
  const reviewItems = dueReviews.length
    ? dueReviews.map((review) => {
        if (review.mistake) {
          return {
            prompt: `Repair your sentence: "${review.mistake.originalSentence}"`,
            answer: review.mistake.naturalSentence,
            source: "mistake"
          };
        }
        if (review.vocabularyChunk) {
          const examples = Array.isArray(review.vocabularyChunk.examples) ? review.vocabularyChunk.examples.join(" / ") : review.vocabularyChunk.translation;
          return {
            prompt: `Use this chunk aloud: ${review.vocabularyChunk.chunk}`,
            answer: examples,
            source: "chunk"
          };
        }
        return {
          prompt: `Explain in your own words: ${review.grammarConcept?.title ?? "today's grammar"}`,
          answer: review.grammarConcept?.explanation,
          source: "grammar"
        };
      })
    : [{ prompt: "Say three things about your day using chunks you already know.", hint: "Use: Di solito, oggi, dopo lezione." }];

  const exerciseItems = mistakes.length
    ? mistakes.flatMap((mistake) => {
        const exercises = Array.isArray(mistake.exercises) ? mistake.exercises : [];
        return exercises.slice(0, 2).map((exercise) => ({
          prompt: typeof exercise === "object" && exercise !== null && "prompt" in exercise ? String(exercise.prompt) : `Rewrite: ${mistake.originalSentence}`,
          answer: typeof exercise === "object" && exercise !== null && "answer" in exercise ? String(exercise.answer) : mistake.naturalSentence,
          source: "mistake"
        }));
      })
    : [
        { prompt: "Translate naturally: I would like to speak Italian better.", answer: "Vorrei parlare meglio italiano.", source: "coach" },
        { prompt: "Make this more natural: Voglio un caffè.", answer: "Vorrei un caffè.", source: "coach" }
      ];

  const grammarExamples = grammarFocus && Array.isArray(grammarFocus.examples) ? (grammarFocus.examples as string[]) : [];
  const missionPhrases = Array.isArray(mission.usefulPhrases) ? (mission.usefulPhrases as string[]) : [];

  const segments: DailySegment[] = [
    {
      id: "review",
      kind: "review",
      title: "Review Yesterday",
      minutes: 5,
      objective: "Wake up the exact things your memory is trying to drop.",
      items: reviewItems.slice(0, 4)
    },
    {
      id: "grammar",
      kind: "grammar",
      title: grammarFocus ? grammarFocus.title : "Grammar in speech",
      minutes: 10,
      objective: grammarFocus ? `Use ${grammarFocus.title.toLowerCase()} in short spoken answers.` : "Turn grammar into fast sentence patterns.",
      items: grammarFocus
        ? [
            { prompt: grammarFocus.explanation, source: "concept" },
            ...grammarExamples.slice(0, 3).map((example) => ({ prompt: `Say a similar sentence: ${example}`, source: "example" }))
          ]
        : [{ prompt: "Build three sentences about today using present tense." }]
    },
    {
      id: "exercises",
      kind: "exercise",
      title: "Targeted Repairs",
      minutes: 10,
      objective: "Convert your own errors into automatic patterns.",
      items: exerciseItems.slice(0, 6)
    },
    {
      id: "conversation",
      kind: "conversation",
      title: "Conversation Mission",
      minutes: 5,
      objective: "Prepare one real-world line you can actually use today.",
      items: [
        { prompt: mission.mission, source: "mission" },
        ...missionPhrases.slice(0, 3).map((phrase) => ({ prompt: phrase, source: "phrase" }))
      ]
    }
  ];

  const studySession = await prisma.studySession.create({
    data: {
      userId,
      date,
      title: "30-minute Italian coach session",
      segments: toJson(segments),
      generatedFrom: toJson({
        dueReviewCount: dueReviews.length,
        weakestGrammar: weakestGrammar.map((topic) => topic.slug),
        mistakeCount: mistakes.length,
        missionId: mission.id
      }),
      coachNote: "Today is built around weak spots, real speaking, and one public-world rep."
    }
  });

  await prisma.dailySession.create({
    data: {
      userId,
      date,
      studySessionId: studySession.id,
      plan: toJson(segments)
    }
  });

  return prisma.studySession.findUniqueOrThrow({ where: { id: studySession.id }, include: { dailySession: true } });
}

export async function completeSession(userId: string, sessionId: string) {
  const session = await prisma.studySession.update({
    where: { id: sessionId },
    data: {
      status: "completed",
      completedMinutes: 30,
      summary: "Completed the 30-minute daily deliberate practice block."
    }
  });

  if (session.userId !== userId) throw new Error("Forbidden");

  await prisma.dailySession.updateMany({
    where: { userId, studySessionId: sessionId },
    data: { status: "completed" }
  });

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  await prisma.user.update({
    where: { id: userId },
    data: {
      totalStudyMinutes: { increment: session.totalMinutes },
      currentStreak: { increment: 1 },
      longestStreak: Math.max(user.longestStreak, user.currentStreak + 1)
    }
  });

  return session;
}
