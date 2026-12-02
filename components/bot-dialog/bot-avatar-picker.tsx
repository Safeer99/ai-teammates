"use client"

import { ShuffleIcon } from "lucide-react"

import { ChatAvatar } from "@/components/chat-avatar"
import { Button } from "@/components/ui/button"

interface BotAvatarPickerProps {
  seed: string
  onShuffle: () => void
}

export function BotAvatarPicker({ seed, onShuffle }: BotAvatarPickerProps) {
  return (
    <div className="flex items-center justify-between py-1">
      <div className="flex items-center gap-3">
        <ChatAvatar seed={seed} className="size-10 shrink-0" />
        <div className="flex flex-col">
          <span className="text-sm leading-none font-medium">Face</span>
          <span className="mt-1 text-xs text-muted-foreground">
            Shuffle until you find one you like.
          </span>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onShuffle}
        className="h-8 gap-1.5 rounded-lg border-border/80 px-3 text-xs font-medium"
      >
        <ShuffleIcon className="size-3.5" />
        Shuffle
      </Button>
    </div>
  )
}
