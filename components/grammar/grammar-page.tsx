"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpenText, Save } from "lucide-react";
import { api } from "@/lib/client/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

export function GrammarPage() {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["grammar"], queryFn: api.grammar });
  const save = useMutation({
    mutationFn: ({ id, manualSummary }: { id: string; manualSummary: string }) => api.updateGrammar(id, { manualSummary }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["grammar"] })
  });

  if (isLoading || !data) return <div className="h-96 rounded-lg border bg-card/70" />;

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="accent">Small concepts</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">Grammar for speaking</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Concepts are intentionally small. Add your own summary when a pattern finally clicks.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {data.map((concept) => {
          const examples = Array.isArray(concept.examples) ? concept.examples : [];
          const mistakes = Array.isArray(concept.commonMistakes) ? concept.commonMistakes : [];
          const draft = drafts[concept.id] ?? concept.manualSummary ?? "";

          return (
            <Card key={concept.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpenText className="h-4 w-4 text-primary" />
                      {concept.title}
                    </CardTitle>
                    <CardDescription>{concept.category} · {concept.cefr}</CardDescription>
                  </div>
                  <Badge variant="outline">{concept.mastery}%</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={concept.mastery} />
                <p className="text-sm text-muted-foreground">{concept.explanation}</p>
                <div className="space-y-2">
                  {examples.slice(0, 3).map((example: string) => (
                    <div key={example} className="rounded-md border bg-background/80 p-2 text-sm">{example}</div>
                  ))}
                </div>
                <div>
                  <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Common traps</div>
                  <div className="flex flex-wrap gap-2">
                    {mistakes.slice(0, 3).map((mistake: string) => (
                      <Badge key={mistake} variant="secondary">{mistake}</Badge>
                    ))}
                  </div>
                </div>
                <Textarea
                  value={draft}
                  placeholder="Add your own summary..."
                  onChange={(event) => setDrafts((current) => ({ ...current, [concept.id]: event.target.value }))}
                />
                <Button variant="outline" onClick={() => save.mutate({ id: concept.id, manualSummary: draft })}>
                  <Save className="h-4 w-4" />
                  Save summary
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
