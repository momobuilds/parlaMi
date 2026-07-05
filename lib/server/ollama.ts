import { z } from "zod";

const chatResponseSchema = z.object({
  message: z.object({
    content: z.string()
  })
});

export async function ollamaChatJSON<T>({
  host,
  model,
  system,
  prompt,
  schemaHint,
  fallback
}: {
  host: string;
  model: string;
  system: string;
  prompt: string;
  schemaHint: string;
  fallback: () => T;
}): Promise<{ data: T; usedFallback: boolean }> {
  try {
    const response = await fetch(`${host.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        format: "json",
        messages: [
          { role: "system", content: `${system}\nReturn only valid JSON. Schema: ${schemaHint}` },
          { role: "user", content: prompt }
        ],
        options: { temperature: 0.2, top_p: 0.9 }
      })
    });

    if (!response.ok) throw new Error(`Ollama responded with ${response.status}`);
    const raw = chatResponseSchema.parse(await response.json());
    return { data: JSON.parse(raw.message.content) as T, usedFallback: false };
  } catch {
    return { data: fallback(), usedFallback: true };
  }
}
