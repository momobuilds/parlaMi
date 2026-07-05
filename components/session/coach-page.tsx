"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, Database, Send, Sparkles } from "lucide-react";
import { api } from "@/lib/client/api";
import type { CorrectionResult } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function CoachPage() {
  const [sentence, setSentence] = useState("Tu torni Iran dopo finire studiare");
  const [result, setResult] = useState<CorrectionResult | null>(null);
  const queryClient = useQueryClient();
  const { data: mistakes } = useQuery({ queryKey: ["mistakes"], queryFn: api.mistakes });
  const correction = useMutation({
    mutationFn: api.correct,
    onSuccess: (data) => {
      setResult(data.result);
      queryClient.invalidateQueries({ queryKey: ["mistakes"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="accent">Mistake-powered coach</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">Correct a sentence</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Write what you would actually say. ParlaMi corrects it, makes it natural, stores the mistake, and turns it into future drills.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" />
              Sentence input
            </CardTitle>
            <CardDescription>Local Ollama is used when available; a deterministic fallback keeps the workflow alive offline.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea value={sentence} onChange={(event) => setSentence(event.target.value)} />
            <Button disabled={correction.isPending || sentence.trim().length < 2} onClick={() => correction.mutate(sentence)}>
              <Send className="h-4 w-4" />
              Correct and save
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Coach output
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result ? (
              <>
                <div className="rounded-md border p-3">
                  <div className="text-xs uppercase text-muted-foreground">Corrected</div>
                  <div className="mt-1 font-medium">{result.corrected}</div>
                </div>
                <div className="rounded-md border p-3">
                  <div className="text-xs uppercase text-muted-foreground">Natural</div>
                  <div className="mt-1 font-medium text-primary">{result.natural}</div>
                </div>
                <div className="rounded-md border p-3 text-sm text-muted-foreground">{result.explanation}</div>
                <div className="space-y-2">
                  {result.mistakes.map((mistake, index) => (
                    <div key={`${mistake.topic}-${index}`} className="rounded-md border p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-medium">{mistake.topic}</div>
                        <Badge variant={mistake.severity === "high" ? "default" : "secondary"}>{mistake.severity}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{mistake.explanation}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
                Your correction JSON will be rendered here after the first submission.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-4 w-4 text-primary" />
            Mistake Database
          </CardTitle>
          <CardDescription>Your errors are not embarrassing. They are the curriculum.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {(mistakes ?? []).map((mistake) => (
            <div key={mistake.id} className="rounded-md border bg-background/80 p-3">
              <div className="flex items-center justify-between gap-3">
                <Badge variant={mistake.mastered ? "secondary" : "accent"}>{mistake.mastered ? "mastered" : "active"}</Badge>
                <span className="text-xs text-muted-foreground">Repeated {mistake.timesRepeated}x</span>
              </div>
              <div className="mt-3 text-sm text-muted-foreground line-through">{mistake.originalSentence}</div>
              <div className="mt-1 text-sm font-medium">{mistake.naturalSentence}</div>
              <p className="mt-2 text-xs text-muted-foreground">{mistake.explanation}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
