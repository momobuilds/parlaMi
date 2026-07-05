import type { CorrectionResult, DashboardPayload } from "@/lib/types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  dashboard: () => request<DashboardPayload>("/api/dashboard"),
  session: () => request<any>("/api/sessions"),
  completeSession: (id: string) => request<any>(`/api/sessions/${id}/complete`, { method: "POST" }),
  correct: (sentence: string) =>
    request<{ result: CorrectionResult; mistake: any }>("/api/corrections", {
      method: "POST",
      body: JSON.stringify({ sentence })
    }),
  grammar: () => request<any[]>("/api/grammar"),
  updateGrammar: (id: string, body: { manualSummary?: string; mastery?: number }) =>
    request<any>(`/api/grammar/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  vocabulary: () => request<any[]>("/api/vocabulary"),
  updateVocabulary: (id: string, body: { manualSummary?: string; mastery?: number }) =>
    request<any>(`/api/vocabulary/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  mistakes: () => request<any[]>("/api/mistakes"),
  missions: () => request<{ today: any; history: any[] }>("/api/missions"),
  updateMission: (id: string, body: { completed?: boolean; confidenceRating?: number; reflection?: string }) =>
    request<any>(`/api/missions/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  reflect: (body: { spokeItalian: boolean; content: string }) =>
    request<any>("/api/reflections", { method: "POST", body: JSON.stringify(body) }),
  progress: () => request<any>("/api/progress"),
  reviews: () => request<any[]>("/api/reviews"),
  review: (body: { reviewItemId: string; rating: "again" | "hard" | "good" | "easy"; responseTimeMs?: number }) =>
    request<any>("/api/reviews", { method: "POST", body: JSON.stringify(body) }),
  settings: () => request<any>("/api/settings"),
  updateSettings: (body: Record<string, unknown>) =>
    request<any>("/api/settings", { method: "PATCH", body: JSON.stringify(body) }),
  health: () => request<any>("/api/health")
};
