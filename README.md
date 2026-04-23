# humanizr

A text rewriting tool that converts AI-generated writing into something that sounds like a person actually wrote it. Paste in your text, pick a style, and get back a humanized version.

## Styles

- **Email** — Warm, direct, professional. The way a thoughtful colleague writes.
- **Marketing** — Punchy, confident, specific. Good copywriting, not breathless hype.
- **CEO** — Brutally brief. Strips a wall of text down to the one or two things that matter.
- **No Emdashes** — Light-touch cleanup. Keeps your original voice, just makes it read like a human.

All styles enforce a few universal rules: no em dashes, no semicolons, and no "not X, but Y" negation patterns.

## Setup

```bash
npm install
```

Add your OpenAI API key to `.env.local`:

```
OPENAI_API_KEY=sk-...
```

```bash
npm run dev
```

## Stack

Next.js, Tailwind 4, TypeScript, OpenAI SDK (GPT-4o with streaming).
