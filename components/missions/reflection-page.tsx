"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Moon, Send } from "lucide-react";
import { api } from "@/lib/client/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function ReflectionPage() {
  const [spokeItalian, setSpokeItalian] = useState(true);
  const [content, setContent] = useState("");
  const [response, setResponse] = useState<any>(null);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: api.reflect,
    onSuccess: (data) => {
      setResponse(data);
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["mistakes"] });
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="accent">Evening loop</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">Reflection</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Tell the coach what happened today. Real conversations become correction data and tomorrow&apos;s exercises.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-primary" />
              Did you speak Italian today?
            </CardTitle>
            <CardDescription>Write in Italian if you can, mixed Italian and English if needed.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-md border p-3">
              <span className="text-sm font-medium">I spoke Italian today</span>
              <Switch checked={spokeItalian} onCheckedChange={setSpokeItalian} />
            </div>
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Oggi ho parlato con..."
              className="min-h-40"
            />
            <Button disabled={mutation.isPending} onClick={() => mutation.mutate({ spokeItalian, content })}>
              <Send className="h-4 w-4" />
              Save reflection
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Coach feedback</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {response?.correction ? (
              <>
                <div className="rounded-md border p-3">
                  <div className="text-xs uppercase text-muted-foreground">Natural version</div>
                  <div className="mt-1 font-medium text-primary">{response.correction.result.natural}</div>
                </div>
                <p className="text-sm text-muted-foreground">{response.correction.result.explanation}</p>
                <div className="space-y-2">
                  {response.correction.result.exercises.map((exercise: any) => (
                    <div key={exercise.prompt} className="rounded-md border p-3 text-sm">
                      <div className="font-medium">{exercise.prompt}</div>
                      <div className="mt-1 text-muted-foreground">{exercise.answer}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
                Feedback appears here after you save a reflection with Italian text.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
