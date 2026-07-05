import { PrismaClient, Prisma } from "@prisma/client";
import roadmap from "../content/roadmap.json";

const prisma = new PrismaClient();

function json(value: unknown) {
  return value as Prisma.InputJsonValue;
}

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "local@parlami.app" },
    update: {},
    create: {
      email: "local@parlami.app",
      name: "Mosi",
      nativeLanguage: "English",
      targetLanguage: "Italian",
      currentCity: "Italy",
      currentLevel: "A1/A2",
      settings: {
        create: {
          ollamaHost: process.env.OLLAMA_HOST ?? "http://localhost:11434",
          ollamaModel: process.env.OLLAMA_MODEL ?? "qwen2.5:7b",
          theme: "system",
          correctionStrictness: 70
        }
      }
    }
  });

  for (const [unitIndex, unit] of roadmap.units.entries()) {
    const dbUnit = await prisma.unit.upsert({
      where: { slug: unit.slug },
      update: {
        title: unit.title,
        description: unit.description,
        cefr: unit.cefr,
        roadmapOrder: unitIndex + 1
      },
      create: {
        slug: unit.slug,
        title: unit.title,
        description: unit.description,
        cefr: unit.cefr,
        roadmapOrder: unitIndex + 1
      }
    });

    for (const [lessonIndex, lesson] of unit.lessons.entries()) {
      const dbLesson = await prisma.lesson.upsert({
        where: { slug: lesson.slug },
        update: {
          title: lesson.title,
          speakingGoal: lesson.speakingGoal,
          grammarFocus: json(lesson.grammarFocus),
          chunkFocus: json(lesson.chunkFocus),
          missionIdeas: json(lesson.missionIdeas),
          order: unitIndex * 10 + lessonIndex + 1,
          unitId: dbUnit.id
        },
        create: {
          unitId: dbUnit.id,
          slug: lesson.slug,
          title: lesson.title,
          speakingGoal: lesson.speakingGoal,
          grammarFocus: json(lesson.grammarFocus),
          chunkFocus: json(lesson.chunkFocus),
          missionIdeas: json(lesson.missionIdeas),
          order: unitIndex * 10 + lessonIndex + 1
        }
      });

      await prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId: user.id, lessonId: dbLesson.id } },
        update: {},
        create: { userId: user.id, lessonId: dbLesson.id }
      });
    }
  }

  const lessons = await prisma.lesson.findMany();
  const lessonByGrammar = new Map<string, string>();
  const lessonByChunk = new Map<string, string>();

  for (const lesson of lessons) {
    const grammarFocus = Array.isArray(lesson.grammarFocus) ? lesson.grammarFocus : [];
    const chunkFocus = Array.isArray(lesson.chunkFocus) ? lesson.chunkFocus : [];
    for (const slug of grammarFocus) lessonByGrammar.set(String(slug), lesson.id);
    for (const chunk of chunkFocus) lessonByChunk.set(String(chunk), lesson.id);
  }

  for (const concept of roadmap.grammarConcepts) {
    const dbConcept = await prisma.grammarConcept.upsert({
      where: { userId_slug: { userId: user.id, slug: concept.slug } },
      update: {
        title: concept.title,
        category: concept.category,
        cefr: concept.cefr,
        priority: concept.priority,
        explanation: concept.explanation,
        examples: json(concept.examples),
        commonMistakes: json(concept.commonMistakes),
        exercises: json(concept.exercises),
        lessonId: lessonByGrammar.get(concept.slug)
      },
      create: {
        userId: user.id,
        lessonId: lessonByGrammar.get(concept.slug),
        slug: concept.slug,
        title: concept.title,
        category: concept.category,
        cefr: concept.cefr,
        priority: concept.priority,
        explanation: concept.explanation,
        examples: json(concept.examples),
        commonMistakes: json(concept.commonMistakes),
        exercises: json(concept.exercises),
        mastery: concept.priority >= 5 ? 18 : 12
      }
    });

    const existingReview = await prisma.reviewItem.findFirst({
      where: { userId: user.id, itemType: "grammar", grammarConceptId: dbConcept.id }
    });

    if (!existingReview) {
      await prisma.reviewItem.create({
        data: { userId: user.id, itemType: "grammar", grammarConceptId: dbConcept.id, dueAt: new Date() }
      });
    }
  }

  for (const chunk of roadmap.vocabularyChunks) {
    const dbChunk = await prisma.vocabularyChunk.upsert({
      where: { userId_chunk: { userId: user.id, chunk: chunk.chunk } },
      update: {
        translation: chunk.translation,
        pronunciation: chunk.pronunciation,
        examples: json(chunk.examples),
        difficulty: chunk.difficulty,
        tags: json(chunk.tags),
        lessonId: lessonByChunk.get(chunk.chunk)
      },
      create: {
        userId: user.id,
        lessonId: lessonByChunk.get(chunk.chunk),
        chunk: chunk.chunk,
        translation: chunk.translation,
        pronunciation: chunk.pronunciation,
        examples: json(chunk.examples),
        difficulty: chunk.difficulty,
        tags: json(chunk.tags),
        mastery: Math.max(8, 28 - chunk.difficulty * 4)
      }
    });

    const existingReview = await prisma.reviewItem.findFirst({
      where: { userId: user.id, itemType: "vocabulary", vocabularyChunkId: dbChunk.id }
    });

    if (!existingReview) {
      await prisma.reviewItem.create({
        data: { userId: user.id, itemType: "vocabulary", vocabularyChunkId: dbChunk.id, dueAt: new Date() }
      });
    }
  }

  for (const achievement of roadmap.achievements) {
    await prisma.achievementDefinition.upsert({
      where: { slug: achievement.slug },
      update: {
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        metric: achievement.metric,
        threshold: achievement.threshold
      },
      create: achievement
    });
  }

  const prepositionConcept = await prisma.grammarConcept.findUnique({
    where: { userId_slug: { userId: user.id, slug: "prepositions-place" } }
  });

  const exampleMistake = await prisma.mistake.findFirst({
    where: { userId: user.id, originalSentence: "Tu torni Iran dopo finire studiare" }
  });

  if (!exampleMistake) {
    const mistake = await prisma.mistake.create({
      data: {
        userId: user.id,
        grammarTopicId: prepositionConcept?.id,
        originalSentence: "Tu torni Iran dopo finire studiare",
        correctedSentence: "Tu torni in Iran dopo aver finito di studiare.",
        naturalSentence: "Torni in Iran dopo aver finito gli studi?",
        explanation: "Use in for movement to a country, and after dopo use aver + past participle for a completed action.",
        mistakeTags: json([
          { type: "missing preposition", topic: "prepositions-place", explanation: "Countries usually need in with movement.", severity: "high" },
          { type: "infinitive chain", topic: "passato-prossimo", explanation: "Use dopo aver finito instead of dopo finire.", severity: "high" }
        ]),
        exercises: json([
          { type: "rewrite", prompt: "Correct this: Torno Iran domani.", answer: "Torno in Iran domani." },
          { type: "speak", prompt: "Ask: Are you going back to Iran after studying?", answer: "Torni in Iran dopo aver finito gli studi?" }
        ]),
        difficulty: 4
      }
    });

    await prisma.reviewItem.create({
      data: { userId: user.id, itemType: "mistake", mistakeId: mistake.id, dueAt: new Date() }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("ParlaMi seed complete.");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
