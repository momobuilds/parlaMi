import { NextResponse } from "next/server";
import { z } from "zod";
import { correctSentence } from "@/lib/server/correction";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  sentence: z.string().min(2).max(1500)
});

export async function POST(request: Request) {
  const body = bodySchema.parse(await request.json());
  const user = await getDefaultUser();
  const correction = await correctSentence({ userId: user.id, sentence: body.sentence });
  return NextResponse.json(correction);
}
