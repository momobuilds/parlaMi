export type SegmentKind = "review" | "grammar" | "exercise" | "conversation";

export type DailySegment = {
  id: string;
  kind: SegmentKind;
  title: string;
  minutes: number;
  objective: string;
  items: Array<{
    prompt: string;
    answer?: string;
    hint?: string;
    source?: string;
  }>;
};

export type CorrectionMistake = {
  type: string;
  topic: string;
  explanation: string;
  severity: "low" | "medium" | "high";
};

export type CorrectionExercise = {
  type: "rewrite" | "fill" | "speak" | "transform";
  prompt: string;
  answer: string;
};

export type CorrectionResult = {
  corrected: string;
  natural: string;
  mistakes: CorrectionMistake[];
  exercises: CorrectionExercise[];
  explanation: string;
  difficulty: number;
};

export type CoachMission = {
  title: string;
  mission: string;
  requiredPattern?: string;
  usefulPhrases: string[];
  vocabulary: Array<{ italian: string; english: string }>;
  generatedFrom: Record<string, unknown>;
};

export type DashboardPayload = {
  user: {
    name: string;
    currentLevel: string;
    currentStreak: number;
    longestStreak: number;
    totalStudyMinutes: number;
    realConversations: number;
    correctedSentences: number;
  };
  mastery: {
    grammar: number;
    vocabulary: number;
    pronunciation: number;
    speaking: number;
  };
  today: {
    sessionId: string | null;
    title: string;
    status: string;
    totalMinutes: number;
    completedMinutes: number;
    coachNote: string;
  } | null;
  dueReviews: number;
  weakestTopics: Array<{ id: string; title: string; mastery: number; category: string }>;
  weeklyProgress: Array<{ day: string; minutes: number; corrections: number; missions: number }>;
  heatmap: Array<{ date: string; count: number }>;
  levelEstimate: {
    listening: number;
    speaking: number;
    grammar: number;
    vocabulary: number;
    writing: number;
    overall: number;
    cefr: string;
  };
  speakingMissions: Array<{ id: string; title: string; status: string; date: string }>;
  achievements: Array<{ title: string; description: string; icon: string; unlockedAt: string }>;
  motivation: string;
};
