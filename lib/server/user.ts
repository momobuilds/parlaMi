import { prisma } from "@/lib/server/prisma";

export async function getDefaultUser() {
  const existing = await prisma.user.findFirst({ include: { settings: true } });
  if (existing) return existing;

  return prisma.user.create({
    data: {
      name: "Mosi",
      settings: {
        create: {
          ollamaHost: process.env.OLLAMA_HOST ?? "http://localhost:11434",
          ollamaModel: process.env.OLLAMA_MODEL ?? "qwen2.5:7b"
        }
      }
    },
    include: { settings: true }
  });
}
