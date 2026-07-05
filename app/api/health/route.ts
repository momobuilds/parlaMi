import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getDefaultUser();
  const settings = await prisma.setting.findUnique({ where: { userId: user.id } });
  let ollama = "unreachable";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const response = await fetch(`${(settings?.ollamaHost ?? "http://localhost:11434").replace(/\/$/, "")}/api/tags`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    ollama = response.ok ? "ready" : "unreachable";
  } catch {
    ollama = "unreachable";
  }

  return NextResponse.json({
    ok: true,
    database: "ready",
    ollama,
    model: settings?.ollamaModel ?? process.env.OLLAMA_MODEL ?? "qwen2.5:7b"
  });
}
