import { ReviewRating } from "@prisma/client";
import { addDays } from "date-fns";

type ScheduleInput = {
  rating: ReviewRating;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
};

export function scheduleNextReview(input: ScheduleInput) {
  const quality = { again: 1, hard: 3, good: 4, easy: 5 }[input.rating];
  let easeFactor = Math.max(1.3, input.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  let intervalDays = input.intervalDays;
  let repetitions = input.repetitions;
  let lapses = input.lapses;

  if (input.rating === "again") {
    repetitions = 0;
    intervalDays = 1;
    lapses += 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else if (repetitions === 0) {
    repetitions = 1;
    intervalDays = input.rating === "easy" ? 3 : 1;
  } else if (repetitions === 1) {
    repetitions = 2;
    intervalDays = input.rating === "hard" ? 3 : input.rating === "easy" ? 7 : 4;
  } else {
    repetitions += 1;
    const multiplier = input.rating === "hard" ? 1.2 : input.rating === "easy" ? easeFactor + 0.3 : easeFactor;
    intervalDays = Math.max(1, Math.round(intervalDays * multiplier));
  }

  return {
    easeFactor,
    intervalDays,
    repetitions,
    lapses,
    dueAt: addDays(new Date(), intervalDays)
  };
}

export function ratingToMasteryDelta(rating: ReviewRating) {
  if (rating === "again") return -8;
  if (rating === "hard") return 2;
  if (rating === "good") return 6;
  return 10;
}
