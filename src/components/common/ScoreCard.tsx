import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/utils/cn";

export type ScoreTone = "good" | "warning" | "critical" | "neutral";

const TONE_HEX: Record<ScoreTone, string> = {
  good: "#0ca30c",
  warning: "#fab219",
  critical: "#d03b3b",
  neutral: "#2a78d6",
};

const TONE_TEXT_CLASS: Record<ScoreTone, string> = {
  good: "text-success-600",
  warning: "text-warning-600",
  critical: "text-danger-600",
  neutral: "text-brand-600",
};

interface ScoreCardProps {
  label: string;
  value: string;
  tone: ScoreTone;
  /** 0-100 — when provided, renders a circular progress ring around the value. */
  progress?: number;
  subtext?: string;
  children?: ReactNode;
}

export function ScoreCard({ label, value, tone, progress, subtext, children }: ScoreCardProps) {
  const color = TONE_HEX[tone];
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = progress != null ? circumference * (1 - Math.min(100, Math.max(0, progress)) / 100) : 0;

  return (
    <Card className="flex flex-col items-center gap-2 p-5 text-center">
      {children ? (
        <div className="flex h-[76px] items-center justify-center">{children}</div>
      ) : progress != null ? (
        <div className="relative flex h-[76px] w-[76px] items-center justify-center">
          <svg width="76" height="76" viewBox="0 0 76 76" className="-rotate-90">
            <circle cx="38" cy="38" r={radius} fill="none" stroke="#e1e0d9" strokeWidth="6" />
            <circle
              cx="38"
              cy="38"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
            />
          </svg>
          <span className={cn("absolute text-base font-semibold", TONE_TEXT_CLASS[tone])}>{value}</span>
        </div>
      ) : (
        <div className="flex h-[76px] items-center justify-center">
          <span className={cn("text-2xl font-semibold", TONE_TEXT_CLASS[tone])}>{value}</span>
        </div>
      )}
      <span className="text-sm font-medium text-neutral-600">{label}</span>
      {subtext && <span className="text-xs text-neutral-400">{subtext}</span>}
    </Card>
  );
}
