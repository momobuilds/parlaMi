import { addDays, format, subDays } from "date-fns";
import type { DashboardPayload } from "@/lib/types";
import { todayStart } from "@/lib/server/dates";
import { ensureTodayMission } from "@/lib/server/missions";
import { motivationLine } from "@/lib/server/motivation";
import { prisma } from "@/lib/server/prisma";
import { ensureTodaySession } from "@/lib/server/session-generator";

function average(values: number[]) {
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function cefrFromOverall(overall: number) {
  if (overall < 25) return "A1";
  if (overall < 45) return "A1/A2";
  if (overall < 65) return "A2";
  if (overall < 78) return "A2/B1";
  if (overall < 90) return "B1";
  return "B1+";
}

export async function getDashboard(userId: string): Promise<DashboardPayload> {
  await ensureTodayMission(userId);
  const todaySession = await ensureTodaySession(userId);
  const date = todayStart();
  const thirtyFiveDaysAgo = subDays(date, 34);
  const sevenDaysAgo = subDays(date, 6);

  const [user, grammar, vocabulary, dueReviews, sessions, missions, reflections, achievements] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.grammarConcept.findMany({ where: { userId }, orderBy: [{ mastery: "asc" }, { priority: "desc" }] }),
    prisma.vocabularyChunk.findMany({ where: { userId } }),
    prisma.reviewItem.count({ where: { userId, dueAt: { lte: new Date() } } }),
    prisma.studySession.findMany({ where: { userId, date: { gte: thirtyFiveDaysAgo } }, orderBy: { date: "asc" } }),
    prisma.mission.findMany({ where: { userId, date: { gte: thirtyFiveDaysAgo } }, orderBy: { date: "desc" }, take: 10 }),
    prisma.reflection.findMany({ where: { userId, date: { gte: thirtyFiveDaysAgo } }, orderBy: { date: "asc" } }),
    prisma.userAchievement.findMany({ where: { userId }, include: { achievement: true }, orderBy: { unlockedAt: "desc" }, take: 6 })
  ]);

  const grammarMastery = average(grammar.map((item) => item.mastery));
  const vocabularyMastery = average(vocabulary.map((item) => item.mastery));
  const speaking = Math.min(100, Math.round((user.realConversations * 4 + missions.filter((m) => m.status === "completed").length * 7 + grammarMastery) / 3));
  const pronunciation = Math.max(10, Math.round((speaking + vocabularyMastery) / 2) - 8);
  const writing = Math.round((grammarMastery + Math.min(100, user.correctedSentences * 2)) / 2);
  const overall = average([grammarMastery, vocabularyMastery, speaking, pronunciation, writing]);
  const cefr = cefrFromOverall(overall);

  const existingEstimate = await prisma.levelEstimate.findFirst({
    where: { userId, date: { gte: date } },
    orderBy: { date: "desc" }
  });

  const latestEstimate = existingEstimate
    ? await prisma.levelEstimate.update({
        where: { id: existingEstimate.id },
        data: {
          listening: Math.max(18, Math.round((vocabularyMastery + speaking) / 2) - 5),
          speaking,
          grammar: grammarMastery,
          vocabulary: vocabularyMastery,
          writing,
          overall,
          cefr,
          rationale: "Estimated from mastery scores, completed sessions, real conversations, missions, and corrected sentences."
        }
      })
    : await prisma.levelEstimate.create({
        data: {
          userId,
          listening: Math.max(18, Math.round((vocabularyMastery + speaking) / 2) - 5),
          speaking,
          grammar: grammarMastery,
          vocabulary: vocabularyMastery,
          writing,
          overall,
          cefr,
          rationale: "Estimated from mastery scores, completed sessions, real conversations, missions, and corrected sentences."
        }
      });

  const weeklyProgress = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(sevenDaysAgo, index);
    const key = format(day, "yyyy-MM-dd");
    const daySessions = sessions.filter((session) => format(session.date, "yyyy-MM-dd") === key);
    return {
      day: format(day, "EEE"),
      minutes: daySessions.reduce((sum, session) => sum + session.completedMinutes, 0),
      corrections: reflections.filter((reflection) => format(reflection.date, "yyyy-MM-dd") === key).length,
      missions: missions.filter((mission) => format(mission.date, "yyyy-MM-dd") === key && mission.status === "completed").length
    };
  });

  const heatmap = Array.from({ length: 35 }, (_, index) => {
    const day = addDays(thirtyFiveDaysAgo, index);
    const key = format(day, "yyyy-MM-dd");
    const completed = sessions.filter((session) => format(session.date, "yyyy-MM-dd") === key && session.status === "completed").length;
    const missionCount = missions.filter((mission) => format(mission.date, "yyyy-MM-dd") === key && mission.status === "completed").length;
    const reflectionCount = reflections.filter((reflection) => format(reflection.date, "yyyy-MM-dd") === key).length;
    return { date: key, count: completed + missionCount + reflectionCount };
  });

  return {
    user: {
      name: user.name,
      currentLevel: user.currentLevel,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      totalStudyMinutes: user.totalStudyMinutes,
      realConversations: user.realConversations,
      correctedSentences: user.correctedSentences
    },
    mastery: {
      grammar: grammarMastery,
      vocabulary: vocabularyMastery,
      pronunciation,
      speaking
    },
    today: {
      sessionId: todaySession.id,
      title: todaySession.title,
      status: todaySession.status,
      totalMinutes: todaySession.totalMinutes,
      completedMinutes: todaySession.completedMinutes,
      coachNote: todaySession.coachNote ?? ""
    },
    dueReviews,
    weakestTopics: grammar.slice(0, 5).map((topic) => ({
      id: topic.id,
      title: topic.title,
      mastery: topic.mastery,
      category: topic.category
    })),
    weeklyProgress,
    heatmap,
    levelEstimate: {
      listening: latestEstimate.listening,
      speaking: latestEstimate.speaking,
      grammar: latestEstimate.grammar,
      vocabulary: latestEstimate.vocabulary,
      writing: latestEstimate.writing,
      overall: latestEstimate.overall,
      cefr: latestEstimate.cefr
    },
    speakingMissions: missions.slice(0, 4).map((mission) => ({
      id: mission.id,
      title: mission.title,
      status: mission.status,
      date: format(mission.date, "yyyy-MM-dd")
    })),
    achievements: achievements.map((achievement) => ({
      title: achievement.achievement.title,
      description: achievement.achievement.description,
      icon: achievement.achievement.icon,
      unlockedAt: achievement.unlockedAt.toISOString()
    })),
    motivation: motivationLine({
      completedToday: todaySession.status === "completed",
      roastLevel: user.roastLevel,
      currentStreak: user.currentStreak
    })
  };
}

export async function getProgress(userId: string) {
  const [dashboard, mistakes, reviews, lessons] = await Promise.all([
    getDashboard(userId),
    prisma.mistake.findMany({
      where: { userId },
      orderBy: [{ mastered: "asc" }, { difficulty: "desc" }, { createdAt: "desc" }],
      take: 20
    }),
    prisma.reviewLog.findMany({ where: { userId }, orderBy: { reviewedAt: "desc" }, take: 50 }),
    prisma.lessonProgress.findMany({
      where: { userId },
      include: { lesson: { include: { unit: true } } },
      orderBy: { lesson: { order: "asc" } }
    })
  ]);

  return { dashboard, mistakes, reviews, lessons };
}
