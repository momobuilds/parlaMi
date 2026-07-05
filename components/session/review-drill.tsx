"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Brain, ThumbsDown, ThumbsUp, Zap } from "lucide-react";
import { api } from "@/lib/client/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ReviewDrill() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["reviews"], queryFn: api.reviews });
  const mutation = useMutation({
    mutationFn: api.review,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  });

  const current = data?.[0];
  if (!current) return null;

  const prompt =
    current.mistake?.originalSentence ??
    current.vocabularyChunk?.chunk ??
    current.grammarConcept?.title ??
    "Review";
  const answer =
    current.mistake?.naturalSentence ??
    current.vocabularyChunk?.translation ??
    current.grammarConcept?.explanation ??
    "";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-primary" />
          Due Review
        </CardTitle>
        <CardDescription>Rate honestly. The scheduler listens.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border p-3">
          <div className="font-medium">{prompt}</div>
          <div className="mt-2 text-sm text-muted-foreground">{answer}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <Button variant="outline" onClick={() => mutation.mutate({ reviewItemId: current.id, rating: "again" })}>
            <ThumbsDown className="h-4 w-4" />
            Again
          </Button>
          <Button variant="outline" onClick={() => mutation.mutate({ reviewItemId: current.id, rating: "hard" })}>
            Hard
          </Button>
          <Button variant="outline" onClick={() => mutation.mutate({ reviewItemId: current.id, rating: "good" })}>
            <ThumbsUp className="h-4 w-4" />
            Good
          </Button>
          <Button onClick={() => mutation.mutate({ reviewItemId: current.id, rating: "easy" })}>
            <Zap className="h-4 w-4" />
            Easy
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
