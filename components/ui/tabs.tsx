import { cn } from "@/lib/utils";

export function Tabs({
  tabs,
  value,
  onChange,
  className
}: {
  tabs: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex rounded-md border bg-muted p-1", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={cn("rounded-sm px-3 py-1.5 text-sm font-medium transition-colors", value === tab.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
