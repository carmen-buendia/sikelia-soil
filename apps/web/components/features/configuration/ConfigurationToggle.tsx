"use client";

export interface ConfigurationToggleProps {
  checked: boolean;
  onChange: () => void;
  label: string;
}

export function ConfigurationToggle({
  checked,
  onChange,
  label,
}: ConfigurationToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative w-12 h-6 rounded-full transition-colors ${
        checked ? "bg-chloro" : "bg-ink/20"
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 bg-paper rounded-full transition-transform ${
          checked ? "translate-x-6" : ""
        }`}
      />
    </button>
  );
}
