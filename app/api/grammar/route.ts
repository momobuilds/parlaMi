import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getDefaultUser();
  const concepts = await prisma.grammarConcept.findMany({
    where: { userId: user.id },
    orderBy: [{ mastery: "asc" }, { priority: "desc" }, { title: "asc" }],
    include: { lesson: { include: { unit: true } } }
  });

  return NextResponse.json(concepts);
}
