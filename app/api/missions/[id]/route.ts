import { NextResponse } from "next/server";
import { z } from "zod";
import { checkAchievements } from "@/lib/server/achievements";
import { prisma } from "@/lib/server/prisma";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  completed: z.boolean().optional(),
  confidenceRating: z.number().min(1).max(5).optional(),
  reflection: z.string().max(2000).optional()
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = bodySchema.parse(await request.json());
  const user = await getDefaultUser();

  const mission = await prisma.mission.update({
    where: { id, userId: user.id },
    data: {
      status: body.completed ? "completed" : undefined,
      completedAt: body.completed ? new Date() : undefined,
      confidenceRating: body.confidenceRating,
      reflection: body.reflection,
      aiFeedback: body.reflection
        ? "Good field note. Turn the best sentence into one repeatable chunk tomorrow."
        : undefined
    }
  });

  if (body.completed) {
    await prisma.user.update({
      where: { id: user.id },
      data: { realConversations: { increment: 1 } }
    });
  }

  const achievements = await checkAchievements(user.id);

  return NextResponse.json({ mission, achievements });
}
