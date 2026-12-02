import { nanoid } from "nanoid"
import { z } from "zod"

export const botFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  job: z.string().min(1, "Job is required"),
  instructions: z.string().optional(),
  avatar: z.string().min(1, "Avatar is required"),
})

export type BotFormValues = z.infer<typeof botFormSchema>

export type BotData = {
  id: string
  name: string
  job: string
  instructions?: string | null
  avatar?: string
}

export const BOT_PRESETS = [
  {
    label: "Research assistant",
    name: "Ada",
    job: "Research assistant",
    instructions:
      "Answer briefly, cite sources, and ask before running anything destructive.",
  },
  {
    label: "Code reviewer",
    name: "Alan",
    job: "Code reviewer",
    instructions:
      "Review code for correctness, security vulnerabilities, edge cases, and architectural best practices.",
  },
  {
    label: "Writing editor",
    name: "Ernest",
    job: "Writing editor",
    instructions:
      "Proofread text, polish tone and flow, fix grammatical errors, and ensure clear, concise communication.",
  },
  {
    label: "Tutor",
    name: "Socrates",
    job: "Tutor",
    instructions:
      "Break down difficult concepts step-by-step, use intuitive analogies, and ask thought-provoking questions.",
  },
] as const

export type BotPreset = (typeof BOT_PRESETS)[number]

export function getBotFormDefaults(bot?: BotData | null): BotFormValues {
  return {
    name: bot?.name ?? "",
    job: bot?.job ?? "",
    instructions: bot?.instructions ?? "",
    avatar: bot?.avatar || nanoid(),
  }
}

export function findMatchingPreset(
  name: string,
  job: string,
  instructions?: string
): string | null {
  const trimmedInstructions = (instructions ?? "").trim()
  const match = BOT_PRESETS.find(
    (p) =>
      p.name === name &&
      p.job === job &&
      p.instructions.trim() === trimmedInstructions
  )
  return match?.label ?? null
}
