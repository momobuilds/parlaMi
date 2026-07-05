"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Sparkles } from "lucide-react";
import { api } from "@/lib/client/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

export function VocabularyPage() {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["vocabulary"], queryFn: api.vocabulary });
  const save = useMutation({
    mutationFn: ({ id, manualSummary }: { id: string; manualSummary: string }) => api.updateVocabulary(id, { manualSummary }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vocabulary"] })
  });

  if (isLoading || !data) return <div className="h-96 rounded-lg border bg-card/70" />;

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="accent">Chunks, not isolated words</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">Vocabulary chunks</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Learn ready-to-say pieces of Italian. The scheduler reviews chunks as speaking tools.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.map((chunk) => {
          const examples = Array.isArray(chunk.examples) ? chunk.examples : [];
          const tags = Array.isArray(chunk.tags) ? chunk.tags : [];
          const draft = drafts[chunk.id] ?? chunk.manualSummary ?? "";

          return (
            <Card key={chunk.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      {chunk.chunk}
                    </CardTitle>
                    <CardDescription>{chunk.translation}</CardDescription>
                  </div>
                  <Badge variant="outline">D{chunk.difficulty}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={chunk.mastery} />
                <div className="rounded-md border bg-background/80 p-2 text-sm text-muted-foreground">{chunk.pronunciation}</div>
                <div className="space-y-2">
                  {examples.slice(0, 2).map((example: string) => (
                    <div key={example} className="rounded-md border p-2 text-sm">{example}</div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag: string) => (
                    <Badge key={tag} variant="secondary">{tag}</Badge>
                  ))}
                </div>
                <Textarea
                  value={draft}
                  placeholder="Your usage note..."
                  onChange={(event) => setDrafts((current) => ({ ...current, [chunk.id]: event.target.value }))}
                />
                <Button variant="outline" onClick={() => save.mutate({ id: chunk.id, manualSummary: draft })}>
                  <Save className="h-4 w-4" />
                  Save note
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
