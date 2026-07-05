"use client";

import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, Trophy } from "lucide-react";
import { api } from "@/lib/client/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function ProgressPage() {
  const { data, isLoading } = useQuery({ queryKey: ["progress"], queryFn: api.progress });

  if (isLoading || !data) return <div className="h-96 rounded-lg border bg-card/70" />;

  const dashboard = data.dashboard;
  const radar = [
    { skill: "Listening", value: dashboard.levelEstimate.listening },
    { skill: "Speaking", value: dashboard.levelEstimate.speaking },
    { skill: "Grammar", value: dashboard.levelEstimate.grammar },
    { skill: "Vocabulary", value: dashboard.levelEstimate.vocabulary },
    { skill: "Writing", value: dashboard.levelEstimate.writing }
  ];

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="accent">Progress tracker</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal">Your Italian telemetry</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          CEFR estimates are approximate and adaptive. The point is not the label; it is knowing what to practice next.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              Level Estimate
            </CardTitle>
            <CardDescription>Current overall estimate: {dashboard.levelEstimate.cefr}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radar}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="skill" />
                  <Radar dataKey="value" stroke="#2f6f66" fill="#2f6f66" fillOpacity={0.22} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.weeklyProgress}>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="minutes" fill="#3778a7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="missions" fill="#d59f34" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Lessons</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.lessons.map((progress: any) => (
              <div key={progress.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">{progress.lesson.title}</div>
                    <div className="text-xs text-muted-foreground">{progress.lesson.unit.title}</div>
                  </div>
                  <Badge variant="outline">{progress.status}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weak Topics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {dashboard.weakestTopics.map((topic: any) => (
              <div key={topic.id} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{topic.title}</span>
                  <span className="text-muted-foreground">{topic.mastery}%</span>
                </div>
                <Progress value={topic.mastery} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboard.achievements.length ? (
              dashboard.achievements.map((achievement: any) => (
                <div key={achievement.title} className="rounded-md border p-3">
                  <div className="font-medium">{achievement.title}</div>
                  <div className="text-sm text-muted-foreground">{achievement.description}</div>
                </div>
              ))
            ) : (
              <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
                Complete sessions and missions to unlock the first achievements.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Active Mistakes</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {data.mistakes.map((mistake: any) => (
            <div key={mistake.id} className="rounded-md border p-3">
              <div className="text-sm text-muted-foreground line-through">{mistake.originalSentence}</div>
              <div className="mt-1 font-medium">{mistake.naturalSentence}</div>
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>Difficulty {mistake.difficulty}</span>
                <span>{mistake.mastered ? "mastered" : "active"}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
