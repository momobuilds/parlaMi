import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getDefaultUser();
  const mistakes = await prisma.mistake.findMany({
    where: { userId: user.id },
    include: { grammarTopic: true, reviewItems: true },
    orderBy: [{ mastered: "asc" }, { difficulty: "desc" }, { createdAt: "desc" }],
    take: 100
  });

  return NextResponse.json(mistakes);
}
