import { NextResponse } from "next/server";
import { checkAchievements } from "@/lib/server/achievements";
import { completeSession } from "@/lib/server/session-generator";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getDefaultUser();
  const session = await completeSession(user.id, id);
  const achievements = await checkAchievements(user.id);
  return NextResponse.json({ session, achievements });
}
