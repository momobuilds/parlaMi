import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  manualSummary: z.string().max(4000).optional(),
  mastery: z.number().min(0).max(100).optional()
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = bodySchema.parse(await request.json());
  const user = await getDefaultUser();
  const updated = await prisma.vocabularyChunk.update({
    where: { id, userId: user.id },
    data: body
  });

  return NextResponse.json(updated);
}
