# Altis AI — SaaS Landing Page Generator

> Generate stunning, responsive SaaS landing pages in seconds using Claude AI.

![Altis AI](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?style=flat-square&logo=tailwindcss)
![Claude](https://img.shields.io/badge/Claude_API-Anthropic-orange?style=flat-square)

---

## What is Altis AI?

Altis AI is a simple SaaS tool where you type a prompt like:

> *"Create a SaaS landing page for a fitness tracking app"*

...and Claude AI generates a **complete, production-ready HTML landing page** with Tailwind CSS — instantly.

---

## Features

- **AI-powered generation** via Claude API
- **Copy to clipboard** with one click
- **Download as `.html` file** instantly
- **Example prompts** to get started quickly
- **Token usage display** after each generation
- **Error handling** for API failures, empty prompts, and rate limits
- **Responsive, dark UI** built with Tailwind CSS
- **No database. No auth. No Stripe.** Pure MVP.

---

## Tech Stack

| Layer      | Technology                  |
|------------|-----------------------------|
| Framework  | Next.js 14 (App Router)     |
| Styling    | Tailwind CSS 3.4            |
| Language   | TypeScript                  |
| AI Model   | Anthropic Claude (Opus)     |
| Deployment | Vercel                      |

---

## Folder Structure

```
altis-ai/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── generate/
│   │   │       └── route.ts       ← Claude API route
│   │   ├── globals.css            ← Global styles
│   │   ├── layout.tsx             ← Root layout
│   │   └── page.tsx               ← Main homepage UI
│   └── lib/
│       └── utils.ts               ← Helper functions
├── .env.example                   ← Environment variable template
├── .gitignore
├── next.config.ts
├── package.json
├── postcss.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## Quick Start (Local Development)

### Step 1 — Clone or create the project

If starting fresh, just make sure all the files are in place as shown above.

### Step 2 — Install dependencies

```bash
npm install
```

### Step 3 — Add your Claude API key

```bash
cp .env.example .env.local
```

Now open `.env.local` and replace the placeholder:

```env
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxxxxxxxxxx
```

> **Get your API key:** https://console.anthropic.com/

### Step 4 — Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## How to Deploy on Vercel

### Method A — Deploy via Vercel CLI (Recommended)

**Step 1** — Install Vercel CLI (if not installed):
```bash
npm install -g vercel
```

**Step 2** — Login to Vercel:
```bash
vercel login
```

**Step 3** — Deploy:
```bash
vercel
```
Follow the prompts. Choose the defaults for everything.

**Step 4** — Add your environment variable:
```bash
vercel env add ANTHROPIC_API_KEY
```
Paste your API key when prompted. Then redeploy:
```bash
vercel --prod
```

---

### Method B — Deploy via Vercel Dashboard (No CLI needed)

1. Push your code to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and click **"Add New Project"**
3. Import your GitHub repository
4. In the **"Environment Variables"** section, add:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** Your Anthropic API key
5. Click **Deploy**

Vercel will automatically build and deploy your project. You'll get a live URL like `https://altis-ai.vercel.app`.

---

## Environment Variables

| Variable             | Required | Description                          |
|----------------------|----------|--------------------------------------|
| `ANTHROPIC_API_KEY`  | ✅ Yes   | Your Anthropic API key               |

**Important:** Never commit `.env.local` to Git. It is already in `.gitignore`.

---

## Customization

### Change the AI model
In `src/app/api/generate/route.ts`, update the `MODEL` constant:
```ts
const MODEL = "claude-opus-4-5-20251101"; // or claude-sonnet-4-5-20250929
```

### Change max output length
In `src/app/api/generate/route.ts`, update `MAX_TOKENS`:
```ts
const MAX_TOKENS = 4096; // increase for longer pages
```

### Modify the system prompt
Edit the `SYSTEM_PROMPT` constant in the same file to change how Claude generates pages.

---

## License

MIT — free to use and modify.

---

*Built with Next.js & Anthropic Claude · Altis AI v1.0 MVP*
