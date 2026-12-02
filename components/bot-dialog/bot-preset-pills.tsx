"use client"

import { cn } from "@/lib/utils"
import { BOT_PRESETS, type BotPreset } from "./schema"

interface BotPresetPillsProps {
  activePreset: string | null
  onSelect: (preset: BotPreset) => void
}

export function BotPresetPills({
  activePreset,
  onSelect,
}: BotPresetPillsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      {BOT_PRESETS.map((preset) => {
        const isSelected = activePreset === preset.label
        return (
          <button
            key={preset.label}
            type="button"
            onClick={() => onSelect(preset)}
            className={cn(
              "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-all select-none",
              isSelected
                ? "border-foreground/80 bg-muted/60 text-foreground"
                : "border-border/80 bg-transparent text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            )}
          >
            {preset.label}
          </button>
        )
      })}
    </div>
  )
}
