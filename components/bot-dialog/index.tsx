"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { nanoid } from "nanoid"
import { Loader2Icon, Trash2Icon } from "lucide-react"

import { createBot, updateBot } from "@/action/bot"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { useBillingGate } from "@/hooks/use-billing-toast"
import { isPlanRequiredError } from "@/lib/billing"
import { isUsageLimitError } from "@/lib/usage"
import { cn } from "@/lib/utils"
import { BotAvatarPicker } from "./bot-avatar-picker"
import { BotPresetPills } from "./bot-preset-pills"
import { DeleteBotDialog } from "./delete-bot-dialog"
import {
  botFormSchema,
  findMatchingPreset,
  getBotFormDefaults,
  type BotData,
  type BotFormValues,
  type BotPreset,
} from "./schema"

export { botFormSchema, type BotData, type BotFormValues }

const PAID_PLAN_BOT_MESSAGE =
  "A paid plan is required to create bots and sandboxes."

export interface BotDialogProps {
  bot?: BotData | null
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactNode
  children?: React.ReactNode
  onSuccess?: (chatId?: string) => void
}

export function BotDialog({
  bot,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  trigger,
  children,
  onSuccess,
}: BotDialogProps) {
  const router = useRouter()
  const { ensurePaidPlan, showUpgradeToast, showUsageLimitToast } =
    useBillingGate()
  const isEdit = Boolean(bot?.id)

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const setOpen = isControlled ? setControlledOpen! : setUncontrolledOpen

  const [serverError, setServerError] = React.useState<string | null>(null)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BotFormValues>({
    resolver: zodResolver(botFormSchema),
    defaultValues: getBotFormDefaults(bot),
  })

  const [watchedAvatar, watchedName, watchedJob, watchedInstructions] =
    useWatch({
      control,
      name: ["avatar", "name", "job", "instructions"],
    })

  const activePreset = React.useMemo(
    () => findMatchingPreset(watchedName, watchedJob, watchedInstructions),
    [watchedName, watchedJob, watchedInstructions]
  )

  React.useEffect(() => {
    if (open) {
      reset(getBotFormDefaults(bot))
    }
  }, [open, bot, reset])

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen && !isEdit && !ensurePaidPlan(PAID_PLAN_BOT_MESSAGE)) {
      return
    }
    setServerError(null)
    setConfirmDeleteOpen(false)
    if (!nextOpen) {
      reset(getBotFormDefaults(bot))
    }
    setOpen(nextOpen)
  }

  const handleSelectPreset = (preset: BotPreset) => {
    const clear = activePreset === preset.label
    setValue("name", clear ? "" : preset.name, { shouldValidate: true })
    setValue("job", clear ? "" : preset.job, { shouldValidate: true })
    setValue("instructions", clear ? "" : preset.instructions, {
      shouldValidate: true,
    })
  }

  const onSubmit = async (values: BotFormValues) => {
    setServerError(null)
    const payload = {
      name: values.name,
      job: values.job,
      instructions: values.instructions || null,
      avatar: values.avatar,
    }

    try {
      if (isEdit && bot) {
        await updateBot({ id: bot.id, ...payload })
        toast.add({
          title: "Bot updated",
          description: `${values.name} was successfully updated.`,
          type: "success",
        })
        handleOpenChange(false)
        router.refresh()
        onSuccess?.()
        return
      }

      if (!ensurePaidPlan(PAID_PLAN_BOT_MESSAGE)) {
        return
      }

      const result = await createBot(payload)
      toast.add({
        title: "Bot created",
        description: `${values.name} was successfully created.`,
        type: "success",
      })
      handleOpenChange(false)
      onSuccess?.(result?.chat?.id)

      if (result?.chat?.id) {
        router.push(`/chats/${result.chat.id}`)
      } else {
        router.refresh()
      }
    } catch (err) {
      const actionLabel = isEdit ? "update" : "create"
      console.error(`Failed to ${actionLabel} bot:`, err)
      const message =
        err instanceof Error ? err.message : `Failed to ${actionLabel} bot`
      setServerError(message)

      if (isPlanRequiredError(err)) {
        showUpgradeToast(PAID_PLAN_BOT_MESSAGE)
      } else if (isUsageLimitError(err)) {
        showUsageLimitToast(message)
      } else {
        toast.add({
          title: `Failed to ${actionLabel} bot`,
          description: message,
          type: "error",
        })
      }
    }
  }

  const handleDeleted = () => {
    handleOpenChange(false)
    router.push("/")
    router.refresh()
    onSuccess?.()
  }

  const triggerElement = trigger || children

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {triggerElement && (
        <DialogTrigger render={triggerElement as React.ReactElement} />
      )}
      <DialogContent className="gap-4 overflow-hidden p-6 sm:max-w-md">
        <DialogHeader className="gap-1">
          <DialogTitle className="text-base font-semibold">
            {isEdit ? "Edit bot" : "New bot"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isEdit
              ? "Update your bot's face, name, and instructions."
              : "Give it a face, a name, and a job to do."}
          </DialogDescription>
        </DialogHeader>

        <BotPresetPills
          activePreset={activePreset}
          onSelect={handleSelectPreset}
        />

        <BotAvatarPicker
          seed={watchedAvatar || bot?.avatar || ""}
          onShuffle={() =>
            setValue("avatar", nanoid(), { shouldValidate: true })
          }
        />

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-3.5"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name" className="text-sm font-medium">
              Name
            </Label>
            <Input
              id="name"
              placeholder="Ada"
              {...register("name")}
              aria-invalid={!!errors.name}
              className="h-9"
            />
            {errors.name && (
              <span className="text-xs text-destructive">
                {errors.name.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="job" className="text-sm font-medium">
              Job
            </Label>
            <Input
              id="job"
              placeholder="Research assistant"
              {...register("job")}
              aria-invalid={!!errors.job}
              className="h-9"
            />
            {errors.job && (
              <span className="text-xs text-destructive">
                {errors.job.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="instructions" className="text-sm font-medium">
              How it should work
            </Label>
            <Textarea
              id="instructions"
              rows={3}
              placeholder="Answer briefly, cite sources, and ask before running anything destructive."
              {...register("instructions")}
              aria-invalid={!!errors.instructions}
              className="min-h-20 resize-none text-sm"
            />
            {errors.instructions && (
              <span className="text-xs text-destructive">
                {errors.instructions.message}
              </span>
            )}
          </div>

          {serverError && (
            <div className="rounded-md bg-destructive/10 p-2 text-xs text-destructive">
              {serverError}
            </div>
          )}

          <DialogFooter
            className={cn(
              "-mx-6 mt-2 -mb-6 flex flex-row items-center border-t border-border/50 bg-muted/20 px-6 py-3",
              isEdit
                ? "justify-between sm:justify-between"
                : "justify-end sm:justify-end"
            )}
          >
            {isEdit && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmDeleteOpen(true)}
                disabled={isSubmitting}
              >
                <Trash2Icon className="mr-1.5 size-4" />
                Delete
              </Button>
            )}
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2Icon className="mr-1.5 size-4 animate-spin" />
                    {isEdit ? "Updating..." : "Creating..."}
                  </>
                ) : isEdit ? (
                  "Update bot"
                ) : (
                  "Create bot"
                )}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>

      {isEdit && bot && (
        <DeleteBotDialog
          bot={bot}
          open={confirmDeleteOpen}
          onOpenChange={setConfirmDeleteOpen}
          onDeleted={handleDeleted}
        />
      )}
    </Dialog>
  )
}

export default BotDialog
