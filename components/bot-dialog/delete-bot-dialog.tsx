"use client"

import * as React from "react"
import { Loader2Icon } from "lucide-react"

import { deleteBot } from "@/action/bot"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "@/components/ui/toast"
import type { BotData } from "./schema"

interface DeleteBotDialogProps {
  bot: BotData
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => void
}

export function DeleteBotDialog({
  bot,
  open,
  onOpenChange,
  onDeleted,
}: DeleteBotDialogProps) {
  const [isDeleting, setIsDeleting] = React.useState(false)

  const handleDelete = async () => {
    try {
      setIsDeleting(true)
      await deleteBot(bot.id)

      toast.add({
        title: "Bot deleted",
        description: `${bot.name} was successfully deleted.`,
        type: "success",
      })

      onOpenChange(false)
      onDeleted()
    } catch (err) {
      console.error("Failed to delete bot:", err)
      const message =
        err instanceof Error ? err.message : "Failed to delete bot"
      toast.add({
        title: "Failed to delete bot",
        description: message,
        type: "error",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {bot.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete this bot and its conversation history.
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2Icon className="mr-1.5 size-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete bot"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
