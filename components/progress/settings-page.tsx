"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Settings } from "lucide-react";
import { api } from "@/lib/client/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export function SettingsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["settings"], queryFn: api.settings });
  const { data: health } = useQuery({ queryKey: ["health"], queryFn: api.health });
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Record<string, any>>({});
  const update = useMutation({
    mutationFn: api.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["health"] });
    }
  });

  useEffect(() => {
    if (!data) return;
    setForm({
      ollamaHost: data.settings?.ollamaHost ?? "http://localhost:11434",
      ollamaModel: data.settings?.ollamaModel ?? "qwen2.5:7b",
      theme: data.settings?.theme ?? "system",
      voiceModeEnabled: data.settings?.voiceModeEnabled ?? false,
      correctionStrictness: data.settings?.correctionStrictness ?? 70,
      coachPersonality: data.settings?.coachPersonality ?? "warm, direct, playful",
      roastLevel: data.user?.roastLevel ?? "funny",
      dailyMinuteTarget: data.user?.dailyMinuteTarget ?? 30
    });
  }, [data]);

  if (isLoading || !data) return <div className="h-96 rounded-lg border bg-card/70" />;

  const set = (key: string, value: any) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="accent">Local AI</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">Settings</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          ParlaMi is designed to run locally with Ollama and SQLite. No cloud inference is required.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-primary" />
              Coach configuration
            </CardTitle>
            <CardDescription>Qwen, Llama, and Mistral-style Ollama models are supported by name.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label>Ollama host</Label>
              <Input value={form.ollamaHost ?? ""} onChange={(event) => set("ollamaHost", event.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Ollama model</Label>
              <Input value={form.ollamaModel ?? ""} onChange={(event) => set("ollamaModel", event.target.value)} placeholder="qwen2.5:7b" />
            </div>
            <div className="grid gap-2">
              <Label>Roast level</Label>
              <Select value={form.roastLevel ?? "funny"} onChange={(event) => set("roastLevel", event.target.value)}>
                <option value="gentle">Gentle</option>
                <option value="funny">Funny</option>
                <option value="savage">Savage</option>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Daily minute target</Label>
              <Input type="number" value={form.dailyMinuteTarget ?? 30} onChange={(event) => set("dailyMinuteTarget", Number(event.target.value))} />
            </div>
            <div className="grid gap-2">
              <Label>Correction strictness</Label>
              <Input type="number" value={form.correctionStrictness ?? 70} onChange={(event) => set("correctionStrictness", Number(event.target.value))} />
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <div className="text-sm font-medium">Voice mode architecture</div>
                <div className="text-xs text-muted-foreground">Reserved for STT, TTS, pronunciation scoring, and conversations.</div>
              </div>
              <Switch checked={Boolean(form.voiceModeEnabled)} onCheckedChange={(checked) => set("voiceModeEnabled", checked)} />
            </div>
            <Button onClick={() => update.mutate(form)} disabled={update.isPending}>
              <Save className="h-4 w-4" />
              Save settings
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-md border p-3">
              <span className="text-sm text-muted-foreground">Database</span>
              <Badge>{health?.database ?? "checking"}</Badge>
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <span className="text-sm text-muted-foreground">Ollama</span>
              <Badge variant={health?.ollama === "ready" ? "default" : "secondary"}>{health?.ollama ?? "checking"}</Badge>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-sm text-muted-foreground">Active model</div>
              <div className="mt-1 font-medium">{health?.model ?? form.ollamaModel}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
