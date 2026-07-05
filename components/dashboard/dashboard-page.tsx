"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, BookOpenText, Flame, MessageCircle, Sparkles, Target, TimerReset } from "lucide-react";
import { api } from "@/lib/client/api";
import { formatMinutes } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function MetricCard({
  title,
  value,
  detail,
  icon: Icon
}: {
  title: string;
  value: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ["dashboard"], queryFn: api.dashboard });

  if (isLoading || !data) {
    return <div className="h-96 rounded-lg border bg-card/70" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge variant="accent">Local-first coach</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal">Ciao {data.user.name}, today has a plan.</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{data.motivation}</p>
        </div>
        <Button asChild>
          <Link href="/session">
            Start session
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Daily streak" value={`${data.user.currentStreak} days`} detail={`Best: ${data.user.longestStreak}`} icon={Flame} />
        <MetricCard title="Study time" value={formatMinutes(data.user.totalStudyMinutes)} detail="Total deliberate practice" icon={TimerReset} />
        <MetricCard title="Level estimate" value={data.levelEstimate.cefr} detail={`${data.levelEstimate.overall}% overall`} icon={BookOpenText} />
        <MetricCard title="Real conversations" value={`${data.user.realConversations}`} detail="Logged speaking reps" icon={MessageCircle} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Progress</CardTitle>
            <CardDescription>Minutes practiced, plus speaking and reflection activity.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.weeklyProgress}>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="minutes" stroke="#2f6f66" fill="#2f6f66" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s Session</CardTitle>
            <CardDescription>{data.today?.coachNote}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status</span>
              <Badge>{data.today?.status ?? "planned"}</Badge>
            </div>
            <Progress value={((data.today?.completedMinutes ?? 0) / Math.max(1, data.today?.totalMinutes ?? 30)) * 100} />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-md border p-3">
                <div className="text-muted-foreground">Due reviews</div>
                <div className="mt-1 text-xl font-semibold">{data.dueReviews}</div>
              </div>
              <div className="rounded-md border p-3">
                <div className="text-muted-foreground">Corrections</div>
                <div className="mt-1 text-xl font-semibold">{data.user.correctedSentences}</div>
              </div>
            </div>
            <Button asChild className="w-full">
              <Link href="/session">
                Open session
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Mastery</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(data.mastery).map(([label, value]) => (
              <div key={label} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="capitalize text-muted-foreground">{label}</span>
                  <span className="font-medium">{value}%</span>
                </div>
                <Progress value={value} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weakest Topics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.weakestTopics.map((topic) => (
              <div key={topic.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">{topic.title}</div>
                    <div className="text-xs text-muted-foreground">{topic.category}</div>
                  </div>
                  <Badge variant="outline">{topic.mastery}%</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Speaking Missions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.speakingMissions.map((mission) => (
              <div key={mission.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                <div>
                  <div className="font-medium">{mission.title}</div>
                  <div className="text-xs text-muted-foreground">{mission.date}</div>
                </div>
                <Badge variant={mission.status === "completed" ? "default" : "secondary"}>{mission.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Practice Heatmap</CardTitle>
            <CardDescription>Last 35 days of sessions, missions, and reflections.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {data.heatmap.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count}`}
                  className="aspect-square rounded-sm border"
                  style={{
                    backgroundColor:
                      day.count === 0
                        ? "hsl(var(--muted))"
                        : day.count === 1
                          ? "#b9d8d1"
                          : day.count === 2
                            ? "#70a99e"
                            : "#2f6f66"
                  }}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Next Moves</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href="/coach">
                Correct a sentence
                <Sparkles className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href="/missions">
                Open mission
                <Target className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between">
              <Link href="/reflection">
                Evening reflection
                <MessageCircle className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
