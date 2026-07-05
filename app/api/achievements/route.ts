import { NextResponse } from "next/server";
import { checkAchievements } from "@/lib/server/achievements";
import { prisma } from "@/lib/server/prisma";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getDefaultUser();
  await checkAchievements(user.id);
  const achievements = await prisma.userAchievement.findMany({
    where: { userId: user.id },
    include: { achievement: true },
    orderBy: { unlockedAt: "desc" }
  });

  return NextResponse.json(achievements);
}
