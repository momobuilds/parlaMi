# ParlaMi

ParlaMi is a local-first personal Italian coach for an A1/A2 learner living in Italy. It is built around deliberate speaking practice, real-life missions, spaced repetition, and a mistake database that turns your own errors into tomorrow's exercises.

It is not a Duolingo clone and it does not digitize Espresso 1. The `Print 2.pdf` file in this directory can act as a broad roadmap reference, but the seed content in ParlaMi is original and editable.

## Stack

- Next.js App Router
- TypeScript
- TailwindCSS
- shadcn/ui-style local components
- React Query
- SQLite
- Prisma ORM
- Ollama local inference

## Quick Start

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

If `npm run db:push` fails with an opaque local Prisma schema-engine error, use the checked SQLite fallback:

```bash
npm run db:sqlite:init
npm run db:seed
```

Open `http://localhost:3000`.

For local AI, run Ollama separately:

```bash
ollama pull qwen2.5:7b
ollama serve
```

You can switch to a local Llama or Mistral model in Settings.

## Core Flows

- Dashboard: streak, study time, CEFR estimate, mastery, weak topics, weekly chart, heatmap, achievements, and today's session.
- Daily Session: 5-minute review, 10-minute grammar, 10-minute targeted repairs, 5-minute conversation prep.
- Sentence Correction: writes learner sentences to the mistake database with corrected and natural versions, explanations, tags, difficulty, exercises, and review scheduling.
- Real-Life Missions: one Italy-based mission per day with useful phrases, vocabulary, confidence rating, completion, and reflection.
- Evening Reflection: captures whether you spoke Italian, corrects your report, stores mistakes, and feeds tomorrow's review.
- Spaced Repetition: Anki-like scheduling for mistakes, grammar, and vocabulary chunks.
- Grammar and Vocabulary: original explanations and chunks, each with editable manual summaries.
- Progress: CEFR skill estimates, lesson roadmap, active mistakes, achievements, and activity charts.

## Architecture

```text
app/
  api/                 Next.js API routes
  */page.tsx           App screens
components/
  ui/                  shadcn-style primitives
  dashboard/           Dashboard UI
  session/             Session, coach, review drill
  missions/            Missions and reflection
  grammar/             Grammar and chunks
  progress/            Progress and settings
content/
  roadmap.json         Editable original curriculum seed data
lib/
  client/api.ts        React Query fetch client
  server/              Prisma, scheduling, analytics, Ollama, correction logic
prisma/
  schema.prisma        SQLite data model
  seed.ts              Initial user, roadmap, concepts, chunks, achievements
```

The current implementation uses Next.js API routes rather than FastAPI because Prisma's TypeScript client fits naturally with Next, React Query, and the local SQLite database. A FastAPI service can be added later for voice pipelines without changing the database model.

## Local AI Contract

All correction calls go through `lib/server/ollama.ts`, targeting:

```text
POST http://localhost:11434/api/chat
```

The correction route asks the model for strict JSON:

```json
{
  "corrected": "",
  "natural": "",
  "mistakes": [],
  "exercises": [],
  "explanation": "",
  "difficulty": 1
}
```

If Ollama is unavailable, ParlaMi uses a deterministic fallback so the app still saves the sentence and keeps the practice loop moving.

## Content Editing

Edit `content/roadmap.json` to change:

- units
- lessons
- grammar concepts
- vocabulary chunks
- achievement definitions

Then reseed:

```bash
npm run db:seed
```

The seed is idempotent: it upserts existing content instead of duplicating it.

## Database

Important models:

- `User`
- `Setting`
- `Unit`
- `Lesson`
- `LessonProgress`
- `GrammarConcept`
- `VocabularyChunk`
- `Mistake`
- `ReviewItem`
- `ReviewLog`
- `StudySession`
- `DailySession`
- `Mission`
- `Reflection`
- `AchievementDefinition`
- `UserAchievement`
- `StatisticSnapshot`
- `LevelEstimate`

Inspect locally:

```bash
npm run db:studio
```

## MVP Roadmap

1. Solidify correction quality with preferred Ollama model prompts.
2. Add bulk mistake search, filtering, and manual edits.
3. Add session timers and per-segment completion.
4. Add richer review card types for speaking, cloze, and transformation drills.
5. Add import/export for content JSON and personal data backup.

## Future Roadmap

- Voice mode with speech-to-text, text-to-speech, pronunciation scoring, and real-time conversation mode.
- FastAPI voice worker for audio processing and pronunciation scoring.
- Local retrieval over personal notes, reflections, and past mistakes.
- Smarter CEFR estimation using rubric-based writing/speaking samples.
- Calendar-based mission planning tied to class days and real locations.
- Optional OCR roadmap extraction from scanned PDFs, still without copying copyrighted lesson text.

## Notes on the Espresso PDF

`Print 2.pdf` appears to be a large scanned/image-based PDF in this workspace. ParlaMi does not copy its examples or explanations. The app uses an original A1/A2 roadmap and keeps the book as a sequencing reference only.
