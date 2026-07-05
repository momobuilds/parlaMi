"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, Mic, RotateCcw, Sparkles } from "lucide-react";
import type { DailySegment } from "@/lib/types";
import { api } from "@/lib/client/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ReviewDrill } from "@/components/session/review-drill";

const segmentIcons = {
  review: RotateCcw,
  grammar: Sparkles,
  exercise: CheckCircle2,
  conversation: Mic
};

export function SessionPage() {
  const queryClient = useQueryClient();
  const { data: session, isLoading } = useQuery({ queryKey: ["session"], queryFn: api.session });
  const complete = useMutation({
    mutationFn: (id: string) => api.completeSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["session"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  });

  if (isLoading || !session) {
    return <div className="h-96 rounded-lg border bg-card/70" />;
  }

  const segments = (Array.isArray(session.segments) ? session.segments : []) as DailySegment[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge variant="accent">30 minutes</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal">{session.title}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{session.coachNote}</p>
        </div>
        <Button disabled={session.status === "completed" || complete.isPending} onClick={() => complete.mutate(session.id)}>
          <CheckCircle2 className="h-4 w-4" />
          {session.status === "completed" ? "Completed" : "Mark complete"}
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {segments.map((segment) => {
          const Icon = segmentIcons[segment.kind];
          return (
            <Card key={segment.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-primary" />
                      {segment.title}
                    </CardTitle>
                    <CardDescription>{segment.objective}</CardDescription>
                  </div>
                  <Badge variant="outline">
                    <Clock className="mr-1 h-3 w-3" />
                    {segment.minutes}m
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {segment.items.map((item, index) => (
                  <div key={`${segment.id}-${index}`} className="rounded-md border bg-background/80 p-3">
                    <div className="text-sm font-medium">{item.prompt}</div>
                    {item.hint ? <div className="mt-2 text-sm text-muted-foreground">{item.hint}</div> : null}
                    {item.answer ? <div className="mt-2 text-sm text-primary">{String(item.answer)}</div> : null}
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <ReviewDrill />
    </div>
  );
}
