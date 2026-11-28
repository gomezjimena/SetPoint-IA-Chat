"use client";

import { MODALITIES } from "@/lib/validation";
import { MODALITY_LABELS } from "@/lib/labels";
import type { Modality } from "@/types/chat";

type Props = { value: Modality; onChange: (value: Modality) => void; disabled?: boolean };

export function ModalitySwitch({ value, onChange, disabled }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Modalidad del partido"
      className="inline-flex rounded-full border border-border bg-surface p-1"
    >
      {MODALITIES.map((m) => {
        const active = m === value;
        return (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(m)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 ${
              active ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground"
            }`}
          >
            {MODALITY_LABELS[m]}
          </button>
        );
      })}
    </div>
  );
}