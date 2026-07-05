import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { correctSentence } from "@/lib/server/correction";
import { todayStart } from "@/lib/server/dates";
import { prisma } from "@/lib/server/prisma";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  spokeItalian: z.boolean(),
  content: z.string().max(3000).default("")
});

export async function POST(request: Request) {
  const body = bodySchema.parse(await request.json());
  const user = await getDefaultUser();
  const date = todayStart();
  let correction = null;

  if (body.spokeItalian && body.content.trim().length > 1) {
    correction = await correctSentence({ userId: user.id, sentence: body.content });
  }

  const reflection = await prisma.reflection.upsert({
    where: { userId_date: { userId: user.id, date } },
    update: {
      spokeItalian: body.spokeItalian,
      content: body.content,
      correctedContent: correction?.result.corrected,
      naturalVersion: correction?.result.natural,
      improvementNotes: correction?.result.explanation,
      extractedMistakes: (correction?.result.mistakes ?? []) as Prisma.InputJsonValue
    },
    create: {
      userId: user.id,
      date,
      spokeItalian: body.spokeItalian,
      content: body.content,
      correctedContent: correction?.result.corrected,
      naturalVersion: correction?.result.natural,
      improvementNotes: correction?.result.explanation,
      extractedMistakes: (correction?.result.mistakes ?? []) as Prisma.InputJsonValue
    }
  });

  if (body.spokeItalian) {
    await prisma.user.update({
      where: { id: user.id },
      data: { realConversations: { increment: 1 } }
    });
  }

  return NextResponse.json({ reflection, correction });
}
