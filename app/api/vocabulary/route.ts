import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getDefaultUser();
  const chunks = await prisma.vocabularyChunk.findMany({
    where: { userId: user.id },
    orderBy: [{ mastery: "asc" }, { difficulty: "desc" }, { chunk: "asc" }],
    include: { lesson: { include: { unit: true } } }
  });

  return NextResponse.json(chunks);
}
