import { prisma } from "@/lib/server/prisma";

export async function checkAchievements(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      missions: { where: { status: "completed" } },
      achievements: true
    }
  });

  if (!user) return [];

  const definitions = await prisma.achievementDefinition.findMany();
  const unlocked = new Set(user.achievements.map((achievement) => achievement.achievementId));
  const newUnlocks = [];

  for (const definition of definitions) {
    if (unlocked.has(definition.id)) continue;

    const value =
      definition.metric === "currentStreak"
        ? user.currentStreak
        : definition.metric === "realConversations"
          ? user.realConversations
          : definition.metric === "correctedSentences"
            ? user.correctedSentences
            : definition.metric === "missionCompleted"
              ? user.missions.length
              : 0;

    if (value >= definition.threshold) {
      newUnlocks.push(
        await prisma.userAchievement.create({
          data: { userId, achievementId: definition.id },
          include: { achievement: true }
        })
      );
    }
  }

  return newUnlocks;
}
