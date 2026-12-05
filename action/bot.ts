"use server"

import * as Sentry from "@sentry/nextjs"
import { revalidatePath } from "next/cache"
import { and, eq, inArray } from "drizzle-orm"
import { nanoid } from "nanoid"
import { z } from "zod"

import { db } from "@/db"
import { requireAuthAndPaidPlan } from "@/lib/billing-server"
import { getDaytonaClient } from "@/lib/daytona"
import {
  SANDBOX_AUTO_STOP_MINUTES,
  SANDBOX_PROVISION_BILLABLE_SECONDS,
} from "@/lib/usage"
import {
  assertWithinSandboxLimit,
  recordSandboxComputeUsage,
} from "@/lib/usage-server"
import {
  bots,
  chats,
  chatMembers,
  insertBotSchema,
  insertChatSchema,
  insertChatMemberSchema,
} from "@/db/schema"

export type CreateBotInput = {
  name: string
  job: string
  instructions?: string | null
  avatar?: string
}

export async function createBot(data: CreateBotInput) {
  const { userId } = await requireAuthAndPaidPlan()

  await assertWithinSandboxLimit(userId, { checkMaxCount: true })

  const daytona = getDaytonaClient()
  const sandbox = await daytona.create({
    autoStopInterval: SANDBOX_AUTO_STOP_MINUTES,
  })

  // Ensure sandbox is started and initialize blank MEMORY.md file on creation via bash touch
  try {
    if (sandbox.state !== "started") {
      await sandbox.start()
    }
    await sandbox.process.executeCommand("touch MEMORY.md")
  } catch (error) {
    console.error("Failed to create blank MEMORY.md in sandbox:", error)
  }

  const botId = nanoid()
  const chatId = nanoid()

  const validatedBot = insertBotSchema.parse({
    ...data,
    id: botId,
    avatar: data.avatar || nanoid(),
    userId,
    sandboxId: sandbox.id,
  })

  const validatedChat = insertChatSchema.parse({
    id: chatId,
    userId,
    kind: "direct",
    name: null,
  })

  const validatedMember = insertChatMemberSchema.parse({
    chatId,
    botId,
  })

  let botRows, chatRows, memberRows
  try {
    ;[botRows, chatRows, memberRows] = await db.batch([
      db.insert(bots).values(validatedBot).returning(),
      db.insert(chats).values(validatedChat).returning(),
      db.insert(chatMembers).values(validatedMember).returning(),
    ])
  } catch (error) {
    try {
      await sandbox.delete()
    } catch (cleanupError) {
      console.error(
        "Failed to clean up sandbox after db insertion failure:",
        cleanupError
      )
    }
    throw error
  }

  const newBot = botRows[0]
  const newChat = chatRows[0]
  const newMember = memberRows[0]

  try {
    await recordSandboxComputeUsage({
      userId,
      botId,
      chatId,
      sandboxId: sandbox.id,
      seconds: SANDBOX_PROVISION_BILLABLE_SECONDS,
      cpu: sandbox.cpu,
      memoryGiB: sandbox.memory,
      diskGiB: sandbox.disk,
      description: `Provisioned sandbox for ${newBot.name}`,
    })
  } catch (usageError) {
    console.error("Failed to record sandbox provisioning usage:", usageError)
  }

  revalidatePath("/")

  Sentry.logger.info("Bot created", {
    botId,
    chatId,
    sandboxId: sandbox.id,
    userId,
  })

  return {
    bot: newBot,
    chat: newChat,
    member: newMember,
  }
}

const updateBotSchema = z.object({
  id: z.string().min(1, "Bot ID is required"),
  name: z.string().min(1, "Name is required"),
  job: z.string().min(1, "Job is required"),
  instructions: z.string().nullable().optional(),
  avatar: z.string().min(1).optional(),
})

export type UpdateBotInput = z.infer<typeof updateBotSchema>

export async function updateBot(data: UpdateBotInput) {
  const { userId } = await requireAuthAndPaidPlan()

  const validatedBot = updateBotSchema.parse(data)

  const [updatedBot] = await db
    .update(bots)
    .set({
      name: validatedBot.name,
      job: validatedBot.job,
      instructions: validatedBot.instructions,
      ...(validatedBot.avatar ? { avatar: validatedBot.avatar } : {}),
    })
    .where(and(eq(bots.id, validatedBot.id), eq(bots.userId, userId)))
    .returning()

  if (!updatedBot) {
    throw new Error("Bot not found or unauthorized")
  }

  revalidatePath("/", "layout")

  return updatedBot
}

export async function deleteBot(botId: string) {
  const { userId } = await requireAuthAndPaidPlan()

  // Find direct chats where this bot is a member
  const members = await db.query.chatMembers.findMany({
    where: (cm, { eq }) => eq(cm.botId, botId),
  })

  const chatIds = members.map((m) => m.chatId)

  // Delete the bot scoped to userId
  const [deletedBot] = await db
    .delete(bots)
    .where(and(eq(bots.id, botId), eq(bots.userId, userId)))
    .returning()

  if (!deletedBot) {
    throw new Error("Bot not found or unauthorized")
  }

  // Delete associated Daytona sandbox if one exists
  if (deletedBot.sandboxId) {
    try {
      const daytona = getDaytonaClient()
      const sandbox = await daytona.get(deletedBot.sandboxId)
      await sandbox.delete()
    } catch (error) {
      console.error("Failed to delete Daytona sandbox:", error)
    }
  }

  // Also delete associated direct chats belonging to this user
  if (chatIds.length > 0) {
    await db
      .delete(chats)
      .where(
        and(
          inArray(chats.id, chatIds),
          eq(chats.userId, userId),
          eq(chats.kind, "direct")
        )
      )
  }

  revalidatePath("/", "layout")

  return deletedBot
}
