"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordFieldProps {
  id: string;
  name: string;
  autoComplete: string;
  required?: boolean;
  placeholder?: string;
  showPasswordLabel: string;
  hidePasswordLabel: string;
}

export function PasswordField({
  id,
  name,
  autoComplete,
  required,
  placeholder,
  showPasswordLabel,
  hidePasswordLabel,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const visibilityLabel = isVisible ? hidePasswordLabel : showPasswordLabel;
  const VisibilityIcon = isVisible ? EyeOff : Eye;

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={isVisible ? "text" : "password"}
        autoComplete={autoComplete}
        required={required}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="w-full px-4 py-3 pr-12 border border-ink/20 focus:outline-none focus:border-ink bg-paper font-mono text-base transition-colors"
        placeholder={placeholder}
      />
      <button
        type="button"
        aria-label={visibilityLabel}
        aria-pressed={isVisible}
        aria-controls={id}
        onClick={() => setIsVisible((visible) => !visible)}
        className="absolute inset-y-0 right-0 flex min-w-11 items-center justify-center text-ink/60 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
      >
        <VisibilityIcon className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
