import * as Sentry from "@sentry/node";
import { defineConfig } from "@trigger.dev/sdk";

import { captureTriggerError, ensureSentryInitialized } from "./trigger/sentry";

export default defineConfig({
  project: "proj_nzppnvcyoerybfdiablu",
  runtime: "node-24",
  logLevel: "log",
  // The max compute seconds a task is allowed to run. If the task run exceeds this duration, it will be stopped.
  // You can override this on an individual task.
  // See https://trigger.dev/docs/runs/max-duration
  maxDuration: 3600,
  retries: {
    enabledInDev: true,
    default: {
      maxAttempts: 3,
      minTimeoutInMs: 1000,
      maxTimeoutInMs: 10000,
      factor: 2,
      randomize: true,
    },
  },
  init: async ({ ctx }) => {
    ensureSentryInitialized(ctx.environment.slug);
  },
  onStart: async ({ ctx }) => {
    ensureSentryInitialized(ctx.environment.slug);
    Sentry.logger.info("Trigger.dev task started", {
      taskId: ctx.task.id,
      runId: ctx.run.id,
      environment: ctx.environment.slug,
    });
  },
  onSuccess: async ({ ctx }) => {
    ensureSentryInitialized(ctx.environment.slug);
    Sentry.logger.info("Trigger.dev task succeeded", {
      taskId: ctx.task.id,
      runId: ctx.run.id,
      environment: ctx.environment.slug,
    });
    await Sentry.flush(2000);
  },
  onFailure: async ({ payload, error, ctx }) => {
    Sentry.logger.error("Trigger.dev task failed", {
      taskId: ctx.task.id,
      runId: ctx.run.id,
      environment: ctx.environment.slug,
      error: error instanceof Error ? error.message : String(error),
    });
    await captureTriggerError(error, {
      taskId: ctx.task.id,
      runId: ctx.run.id,
      environment: ctx.environment.slug,
      payload,
      source: "onFailure",
    });
  },
  dirs: ["trigger"],
});
