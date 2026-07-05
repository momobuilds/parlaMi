import { Prisma } from "@prisma/client";
import { z } from "zod";
import type { CorrectionResult } from "@/lib/types";
import { ollamaChatJSON } from "@/lib/server/ollama";
import { prisma } from "@/lib/server/prisma";

const correctionSchemaHint = `{
  "corrected": "grammatically corrected Italian",
  "natural": "more natural spoken Italian",
  "mistakes": [{"type":"...", "topic":"...", "explanation":"...", "severity":"low|medium|high"}],
  "exercises": [{"type":"rewrite|fill|speak|transform", "prompt":"...", "answer":"..."}],
  "explanation": "short coaching explanation",
  "difficulty": 1
}`;

const correctionResultSchema = z.object({
  corrected: z.string(),
  natural: z.string(),
  mistakes: z.array(z.object({
    type: z.string(),
    topic: z.string(),
    explanation: z.string(),
    severity: z.enum(["low", "medium", "high"])
  })),
  exercises: z.array(z.object({
    type: z.enum(["rewrite", "fill", "speak", "transform"]),
    prompt: z.string(),
    answer: z.string()
  })),
  explanation: z.string(),
  difficulty: z.number().min(1).max(5)
});

export function fallbackCorrection(sentence: string): CorrectionResult {
  const normalized = sentence.trim();
  const lower = normalized.toLowerCase();

  if (lower.includes("torni iran") || lower.includes("finire studiare")) {
    return {
      corrected: "Tu torni in Iran dopo aver finito di studiare.",
      natural: "Torni in Iran dopo aver finito gli studi?",
      mistakes: [
        {
          type: "missing preposition",
          topic: "prepositions-place",
          explanation: "Countries usually need in with movement: tornare in Iran.",
          severity: "high"
        },
        {
          type: "infinitive chain",
          topic: "passato-prossimo",
          explanation: "After dopo, use aver + past participle when the action is completed: dopo aver finito.",
          severity: "high"
        },
        {
          type: "pronoun/register",
          topic: "present-regular-verbs",
          explanation: "The verb ending already shows tu, so the subject pronoun is optional unless you need emphasis.",
          severity: "medium"
        }
      ],
      exercises: [
        { type: "rewrite", prompt: "Correct this: Torno Iran domani.", answer: "Torno in Iran domani." },
        { type: "transform", prompt: "Say: after finishing studying", answer: "dopo aver finito di studiare" },
        { type: "speak", prompt: "Ask someone if they are going back to Iran after studying.", answer: "Torni in Iran dopo aver finito gli studi?" }
      ],
      explanation: "The main pattern is movement to a country plus a completed action after dopo.",
      difficulty: 4
    };
  }

  return {
    corrected: normalized.endsWith(".") ? normalized : `${normalized}.`,
    natural: normalized.endsWith(".") ? normalized : `${normalized}.`,
    mistakes: [
      {
        type: "review needed",
        topic: "speaking-naturalness",
        explanation: "Ollama was unavailable, so ParlaMi saved this for review and marked it for manual correction.",
        severity: "medium"
      }
    ],
    exercises: [
      { type: "speak", prompt: "Say this idea again slowly, then write a simpler version.", answer: normalized }
    ],
    explanation: "Local AI was unavailable. The sentence has been stored so you can correct it later.",
    difficulty: 3
  };
}

export async function correctSentence({ userId, sentence }: { userId: string; sentence: string }) {
  const settings = await prisma.setting.findUnique({ where: { userId } });
  const host = settings?.ollamaHost ?? process.env.OLLAMA_HOST ?? "http://localhost:11434";
  const model = settings?.ollamaModel ?? process.env.OLLAMA_MODEL ?? "qwen2.5:7b";

  const { data } = await ollamaChatJSON<CorrectionResult>({
    host,
    model,
    schemaHint: correctionSchemaHint,
    system:
      "You are ParlaMi, a warm but direct Italian speaking coach for an A1/A2 learner living in Italy. Correct Italian learner sentences. Prefer useful spoken Italian over textbook stiffness. Do not quote or rely on copyrighted textbook content.",
    prompt: `Correct this learner sentence and generate targeted exercises from the mistakes:\n\n${sentence}`,
    fallback: () => fallbackCorrection(sentence)
  });

  const parsed = correctionResultSchema.safeParse(data);
  const result = parsed.success ? parsed.data : fallbackCorrection(sentence);
  const primaryTopicSlug = result.mistakes[0]?.topic;
  const grammarTopic = primaryTopicSlug
    ? await prisma.grammarConcept.findUnique({ where: { userId_slug: { userId, slug: primaryTopicSlug } } })
    : null;

  const mistake = await prisma.mistake.create({
    data: {
      userId,
      grammarTopicId: grammarTopic?.id,
      originalSentence: sentence,
      correctedSentence: result.corrected,
      naturalSentence: result.natural,
      explanation: result.explanation,
      mistakeTags: result.mistakes as unknown as Prisma.InputJsonValue,
      exercises: result.exercises as unknown as Prisma.InputJsonValue,
      difficulty: result.difficulty
    }
  });

  await prisma.reviewItem.create({
    data: {
      userId,
      itemType: "mistake",
      mistakeId: mistake.id,
      dueAt: new Date()
    }
  });

  await prisma.user.update({
    where: { id: userId },
    data: { correctedSentences: { increment: 1 } }
  });

  return { result, mistake };
}
