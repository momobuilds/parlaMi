"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BarChart3,
  BookOpenText,
  Bot,
  CalendarCheck,
  Dumbbell,
  Home,
  MessageSquareText,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/session", label: "Session", icon: Dumbbell },
  { href: "/coach", label: "Corrections", icon: Bot },
  { href: "/missions", label: "Missions", icon: Target },
  { href: "/reflection", label: "Reflection", icon: MessageSquareText },
  { href: "/grammar", label: "Grammar", icon: BookOpenText },
  { href: "/vocabulary", label: "Chunks", icon: Sparkles },
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-card/95 backdrop-blur lg:block">
        <div className="flex h-full flex-col">
          <Link href="/" className="flex h-16 items-center gap-3 border-b px-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold leading-none">ParlaMi</div>
              <div className="text-xs text-muted-foreground">Personal Italian coach</div>
            </div>
          </Link>
          <nav className="flex-1 space-y-1 p-3">
            {nav.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
                    active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t p-3">
            <Button variant="ghost" className="w-full justify-start" onClick={() => setTheme(isDark ? "light" : "dark")} aria-label="Toggle theme">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {isDark ? "Light mode" : "Dark mode"}
            </Button>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <CalendarCheck className="h-5 w-5 text-primary" />
            ParlaMi
          </Link>
          <Button variant="ghost" size="icon" onClick={() => setTheme(isDark ? "light" : "dark")} aria-label="Toggle theme">
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
          {nav.slice(0, 8).map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn("flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-medium", active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="lg:pl-64">
        <div className="min-h-screen coach-grid">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
