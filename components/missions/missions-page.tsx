"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, MapPinned, Target } from "lucide-react";
import { api } from "@/lib/client/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function MissionsPage() {
  const [confidence, setConfidence] = useState("3");
  const [reflection, setReflection] = useState("");
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["missions"], queryFn: api.missions });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: { completed?: boolean; confidenceRating?: number; reflection?: string } }) =>
      api.updateMission(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["missions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  });

  if (isLoading || !data) return <div className="h-96 rounded-lg border bg-card/70" />;

  const today = data.today;
  const phrases = Array.isArray(today.usefulPhrases) ? today.usefulPhrases : [];
  const vocabulary = Array.isArray(today.vocabulary) ? today.vocabulary : [];

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="accent">Italy mode</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">Real-life mission</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          One small public-world rep per day. Speaking fluency grows fastest when the practice has witnesses.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  {today.title}
                </CardTitle>
                <CardDescription>{today.requiredPattern}</CardDescription>
              </div>
              <Badge variant={today.status === "completed" ? "default" : "secondary"}>{today.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border bg-background/80 p-4 text-lg font-medium">{today.mission}</div>
            <div>
              <div className="mb-2 text-sm font-medium">Useful phrases</div>
              <div className="grid gap-2 md:grid-cols-2">
                {phrases.map((phrase: string) => (
                  <div key={phrase} className="rounded-md border p-3 text-sm">{phrase}</div>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-sm font-medium">Vocabulary</div>
              <div className="flex flex-wrap gap-2">
                {vocabulary.map((item: { italian: string; english: string }) => (
                  <Badge key={item.italian} variant="outline">{item.italian} · {item.english}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPinned className="h-4 w-4 text-primary" />
              Completion
            </CardTitle>
            <CardDescription>Log what happened so tomorrow can adapt.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={confidence} onChange={(event) => setConfidence(event.target.value)}>
              <option value="1">1 · I froze</option>
              <option value="2">2 · Rough but alive</option>
              <option value="3">3 · Usable</option>
              <option value="4">4 · Pretty smooth</option>
              <option value="5">5 · I owned it</option>
            </Select>
            <Textarea value={reflection} onChange={(event) => setReflection(event.target.value)} placeholder="What happened? What did you say?" />
            <Button
              disabled={update.isPending}
              onClick={() =>
                update.mutate({
                  id: today.id,
                  body: { completed: true, confidenceRating: Number(confidence), reflection }
                })
              }
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark mission complete
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mission History</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {data.history.map((mission) => (
            <div key={mission.id} className="rounded-md border bg-background/80 p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium">{mission.title}</div>
                <Badge variant={mission.status === "completed" ? "default" : "secondary"}>{mission.status}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{mission.mission}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
