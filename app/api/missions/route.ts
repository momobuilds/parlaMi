import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { ensureTodayMission } from "@/lib/server/missions";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getDefaultUser();
  const today = await ensureTodayMission(user.id);
  const history = await prisma.mission.findMany({
    where: { userId: user.id },
    orderBy: { date: "desc" },
    take: 20
  });

  return NextResponse.json({ today, history });
}
