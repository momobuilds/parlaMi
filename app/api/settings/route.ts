import { NextResponse } from "next/server";
import { RoastLevel } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

const settingsSchema = z.object({
  ollamaHost: z.string().url().optional(),
  ollamaModel: z.string().min(1).max(120).optional(),
  theme: z.string().optional(),
  voiceModeEnabled: z.boolean().optional(),
  correctionStrictness: z.number().min(0).max(100).optional(),
  coachPersonality: z.string().max(500).optional(),
  roastLevel: z.nativeEnum(RoastLevel).optional(),
  dailyMinuteTarget: z.number().min(5).max(120).optional()
});

export async function GET() {
  const user = await getDefaultUser();
  const settings = await prisma.setting.findUnique({ where: { userId: user.id } });
  return NextResponse.json({ user, settings });
}

export async function PATCH(request: Request) {
  const body = settingsSchema.parse(await request.json());
  const user = await getDefaultUser();

  const [updatedSettings, updatedUser] = await prisma.$transaction([
    prisma.setting.upsert({
      where: { userId: user.id },
      update: {
        ollamaHost: body.ollamaHost,
        ollamaModel: body.ollamaModel,
        theme: body.theme,
        voiceModeEnabled: body.voiceModeEnabled,
        correctionStrictness: body.correctionStrictness,
        coachPersonality: body.coachPersonality
      },
      create: {
        userId: user.id,
        ollamaHost: body.ollamaHost ?? "http://localhost:11434",
        ollamaModel: body.ollamaModel ?? "qwen2.5:7b",
        theme: body.theme ?? "system",
        voiceModeEnabled: body.voiceModeEnabled ?? false,
        correctionStrictness: body.correctionStrictness ?? 70,
        coachPersonality: body.coachPersonality ?? "warm, direct, playful"
      }
    }),
    prisma.user.update({
      where: { id: user.id },
      data: {
        roastLevel: body.roastLevel,
        dailyMinuteTarget: body.dailyMinuteTarget
      }
    })
  ]);

  return NextResponse.json({ user: updatedUser, settings: updatedSettings });
}
