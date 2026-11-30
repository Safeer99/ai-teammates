import * as Sentry from "@sentry/node";

export function ensureSentryInitialized(environment?: string) {
  const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn || Sentry.isInitialized()) {
    return;
  }

  Sentry.init({
    dsn,
    environment,
    enableOpenTelemetrySetup: false,
    integrations: [
      Sentry.openTelemetryIntegration(),
      Sentry.consoleLoggingIntegration({ levels: ["log", "warn", "error"] }),
    ],
  });
}

export async function captureTriggerError(
  error: unknown,
  context: {
    taskId: string;
    runId?: string;
    chatId?: string;
    environment?: string;
    payload?: unknown;
    source?: string;
  }
) {
  ensureSentryInitialized(context.environment);

  Sentry.withScope((scope) => {
    scope.setTag("trigger.task", context.taskId);
    if (context.runId) {
      scope.setTag("trigger.run_id", context.runId);
    }
    if (context.chatId) {
      scope.setTag("trigger.chat_id", context.chatId);
    }
    if (context.environment) {
      scope.setTag("trigger.environment", context.environment);
    }
    if (context.source) {
      scope.setTag("trigger.source", context.source);
    }
    scope.setContext("trigger", {
      taskId: context.taskId,
      runId: context.runId,
      chatId: context.chatId,
      environment: context.environment,
      source: context.source,
    });
    if (context.payload !== undefined) {
      scope.setExtra("payload", context.payload);
    }
    Sentry.captureException(error);
  });

  await Sentry.flush(2000);
}
