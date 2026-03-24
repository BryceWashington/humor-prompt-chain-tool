"use client";

import * as React from "react";
import { useTheme, type Theme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeSettings() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-24 animate-pulse bg-muted rounded-lg" />;
  }

  const themes: { name: string; value: Theme; icon: any }[] = [
    { name: "Light", value: "light", icon: Sun },
    { name: "Dark", value: "dark", icon: Moon },
    { name: "System", value: "system", icon: Monitor },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {themes.map((t) => {
        const Icon = t.icon;
        const isActive = theme === t.value;
        return (
          <Button
            key={t.value}
            variant={isActive ? "default" : "outline"}
            className={cn(
              "h-24 flex flex-col gap-2 items-center justify-center border-2",
              isActive ? "border-primary" : "border-transparent"
            )}
            onClick={() => setTheme(t.value)}
          >
            <Icon className="h-6 w-6" />
            <span className="font-semibold">{t.name}</span>
          </Button>
        );
      })}
    </div>
  );
}
