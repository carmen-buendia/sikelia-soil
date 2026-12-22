import { Check } from "lucide-react";

export interface StepDotProps {
  number: number;
  label: string;
  done: boolean;
  active: boolean;
}

export function StepDot({
  number,
  label,
  done,
  active,
}: StepDotProps) {
  return (
    <li className="flex items-center gap-2 shrink-0">
      <span
        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
          done
            ? "bg-chloro text-white"
            : active
              ? "bg-ink text-paper"
              : "bg-ink/10 text-ink/40"
        }`}
      >
        {done ? <Check className="w-4 h-4" /> : number}
      </span>
      <span
        className={`font-mono text-xs uppercase tracking-wider font-bold ${
          active ? "text-ink" : done ? "text-chloro" : "text-ink/40"
        }`}
      >
        {label}
      </span>
    </li>
  );
}
