import { NextResponse } from "next/server";
import { ReviewRating } from "@prisma/client";
import { z } from "zod";
import { clamp } from "@/lib/utils";
import { prisma } from "@/lib/server/prisma";
import { ratingToMasteryDelta, scheduleNextReview } from "@/lib/server/scheduling";
import { getDefaultUser } from "@/lib/server/user";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  reviewItemId: z.string(),
  rating: z.nativeEnum(ReviewRating),
  responseTimeMs: z.number().optional()
});

export async function GET() {
  const user = await getDefaultUser();
  const due = await prisma.reviewItem.findMany({
    where: { userId: user.id, dueAt: { lte: new Date() } },
    include: { grammarConcept: true, vocabularyChunk: true, mistake: true },
    orderBy: { dueAt: "asc" },
    take: 30
  });

  return NextResponse.json(due);
}

export async function POST(request: Request) {
  const body = bodySchema.parse(await request.json());
  const user = await getDefaultUser();
  const review = await prisma.reviewItem.findUniqueOrThrow({
    where: { id: body.reviewItemId },
    include: { grammarConcept: true, vocabularyChunk: true, mistake: true }
  });

  if (review.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const next = scheduleNextReview({
    rating: body.rating,
    easeFactor: review.easeFactor,
    intervalDays: review.intervalDays,
    repetitions: review.repetitions,
    lapses: review.lapses
  });

  const delta = ratingToMasteryDelta(body.rating);

  const updated = await prisma.$transaction(async (tx) => {
    await tx.reviewLog.create({
      data: {
        userId: user.id,
        reviewItemId: review.id,
        rating: body.rating,
        responseTimeMs: body.responseTimeMs
      }
    });

    const updatedReview = await tx.reviewItem.update({
      where: { id: review.id },
      data: {
        dueAt: next.dueAt,
        intervalDays: next.intervalDays,
        easeFactor: next.easeFactor,
        repetitions: next.repetitions,
        lapses: next.lapses,
        lastReviewedAt: new Date()
      }
    });

    if (review.grammarConceptId && review.grammarConcept) {
      await tx.grammarConcept.update({
        where: { id: review.grammarConceptId },
        data: { mastery: clamp(review.grammarConcept.mastery + delta) }
      });
    }

    if (review.vocabularyChunkId && review.vocabularyChunk) {
      await tx.vocabularyChunk.update({
        where: { id: review.vocabularyChunkId },
        data: { mastery: clamp(review.vocabularyChunk.mastery + delta) }
      });
    }

    if (review.mistakeId && review.mistake) {
      await tx.mistake.update({
        where: { id: review.mistakeId },
        data: {
          timesRepeated: { increment: 1 },
          mastered: next.repetitions >= 4 && body.rating !== "again"
        }
      });
    }

    return updatedReview;
  });

  return NextResponse.json(updated);
}
