<div align="center">
  <img src="https://api.dicebear.com/10.x/gaze/svg?seed=ai-teammates&animationVariant=medium&borderRadius=50" alt="AI Teammates Logo" width="96" height="96" />
  <h1>AI Teammates</h1>
  <p>Create and collaborate with autonomous AI teammates that have their own roles, long-term memory, and cloud computers.</p>
  <p>
    <a href="https://trigger.dev/"><img src="https://img.shields.io/badge/Trigger.dev-22FF66?style=for-the-badge&logoColor=black" alt="Trigger.dev" /></a>
    <a href="https://www.daytona.io/"><img src="https://img.shields.io/badge/Daytona-000000?style=for-the-badge&logoColor=white" alt="Daytona" /></a>
    <a href="https://ai.google.dev/"><img src="https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini" /></a>
    <a href="https://ai-sdk.dev/"><img src="https://img.shields.io/badge/Vercel_AI_SDK-111111?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel AI SDK" /></a>
    <a href="https://clerk.com/"><img src="https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white" alt="Clerk" /></a>
    <a href="https://neon.tech/"><img src="https://img.shields.io/badge/Neon-00E599?style=for-the-badge&logo=neon&logoColor=black" alt="Neon" /></a>
    <a href="https://sentry.io/"><img src="https://img.shields.io/badge/Sentry-362D59?style=for-the-badge&logo=sentry&logoColor=white" alt="Sentry" /></a>
    <a href="https://www.dicebear.com/"><img src="https://img.shields.io/badge/DiceBear-1689FC?style=for-the-badge&logoColor=white" alt="DiceBear" /></a>
  </p>
</div>

## Features

- 🤖 **Custom Teammates** — Create AI teammates with unique roles, instructions, and animated avatars.
- 💬 **1:1 & Group Chats** — Chat privately or bring multiple teammates together with automatic task handoffs.
- 🖥️ **Cloud Computers** — Each teammate gets an isolated sandbox with terminal, files, desktop control, and live VNC preview.
- 🧠 **Long-Term Memory** — Teammates remember preferences and context across both direct and group chats.
- ⚡ **Durable Streaming** — Reliable, multi-step AI responses that continue running even during long tasks.
- 💳 **Plans & Usage Tracking** — Built-in sign-in, subscription plans, and monthly AI and sandbox usage dashboards.

## Tech Stack

- ⚛️ **App Framework** — Next.js (App Router), React, and TypeScript.
- 🎨 **UI & Styling** — Tailwind CSS, shadcn/ui, and AI chat components.
- 🧠 **AI & Background Agents** — Google Gemini, Vercel AI SDK, and Trigger.dev.
- ☁️ **Cloud Sandboxes** — Daytona for isolated workspaces and live desktop streaming.
- 🗄️ **Database** — Neon Serverless Postgres with Drizzle ORM.
- 🔐 **Auth, Billing & Monitoring** — Clerk for authentication/subscriptions and Sentry for error tracking.

## Architecture & Flow

```mermaid
flowchart TD
    User(["👤 User Browser"]) --> Clerk{{"🔐 Clerk Auth & Billing"}}
    Clerk --> NextApp["⚛️ Next.js App & Server Actions"]

    subgraph Data["Data & State"]
        Neon[("🗄️ Neon Postgres via Drizzle")]
    end

    subgraph Execution["AI & Cloud Execution"]
        Trigger[["⚡ Trigger.dev Agent Workflow"]]
        Gemini("🧠 Google Gemini via Vercel AI SDK")
        Daytona[/"☁️ Daytona Cloud Sandbox"/]
        VNC[\"🖥️ Live VNC Desktop Preview"/]
    end

    Sentry(("🛡️ Sentry"))

    NextApp -->|Read & Write| Neon
    NextApp -->|Start Chat Turn| Trigger
    NextApp -->|Stream Desktop| VNC

    Trigger -->|Generate & Stream| Gemini
    Trigger -->|Handoff in Group Chat| Trigger
    Trigger -->|Commands, Files & GUI| Daytona
    Trigger -->|Record Usage| Neon

    Daytona --> VNC
    NextApp -.->|Errors & Logs| Sentry
    Trigger -.->|Errors & Logs| Sentry
```

## Project Structure

```text
├── action/              # Server actions for teammates, chats, and sandboxes
├── app/                 # Pages, auth routes, pricing, usage dashboard, and webhooks
├── components/          # Chat interface, VNC desktop preview, dialogs, and UI primitives
├── db/                  # Database client and schema
├── lib/                 # Billing, usage tracking, and service helpers
├── queries/             # Server-side data queries
└── trigger/             # Background AI agent workflows and sandbox tools
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the required credentials:

```bash
cp .env.example .env.local
```

```env
# Database (Neon Postgres)
DATABASE_URL=
DATABASE_URL_UNPOOLED=

# Clerk Auth & Billing
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SIGNING_SECRET=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/

# AI Provider (Google Gemini)
GOOGLE_GENERATIVE_AI_API_KEY=
GOOGLE_GENERATIVE_AI_MODEL=

# Trigger.dev
TRIGGER_SECRET_KEY=

# Daytona
DAYTONA_API_KEY=
DAYTONA_API_URL=

# Sentry (optional)
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_DSN=
SENTRY_AUTH_TOKEN=
```

### 3. Push the database schema

```bash
npm run db:push
```

### 4. Run the development servers

Start the Next.js app and the Trigger.dev dev worker in separate terminals:

```bash
npm run dev
```

```bash
npx trigger.dev@latest dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the Next.js production bundle |
| `npm run start` | Start the production Next.js server |
| `npm run lint` | Run ESLint |
| `npm run format` | Format TypeScript files with Prettier |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run db:push` | Push Drizzle schema changes to Postgres |
| `npm run db:studio` | Open Drizzle Studio to inspect the database |
