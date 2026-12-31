# Deadline Zero

**An AI productivity companion that ranks your work, blocks time for it, and warns you before a deadline slips.**

[![Live demo](https://img.shields.io/badge/Live%20demo-deadline--zero--sigma.vercel.app-dcbf86?logo=vercel&logoColor=white)](https://deadline-zero-sigma.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react)](https://react.dev/)
[![three.js](https://img.shields.io/badge/three.js-3D-black?logo=three.js)](https://threejs.org/)
[![Gemini](https://img.shields.io/badge/Gemini-AI-4285F4?logo=google)](https://ai.google.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

### 👉 [deadline-zero-sigma.vercel.app](https://deadline-zero-sigma.vercel.app)

![Deadline Zero hero: a 3D champagne-glass ring beside the headline "Zero missed deadlines."](docs/hero.png)

---

## Overview

Deadline Zero is built for anyone juggling more commitments than hours: students, developers, founders. Add your tasks, habits and goals, and Google Gemini turns them into a ranked plan, a focus schedule and an early warning when something is at risk.

The interface is a premium "liquid glass" design: a 3D glass ring that reacts to your cursor and turns as you scroll, glass panels in onyx and champagne gold, and smooth scroll-driven motion into the dashboard.

## Features

**Planning**
- **AI prioritization**: Gemini ranks every task by deadline, effort and impact, explains why, and gives you the single next action to take.
- **Risk alerts and recovery plans**: flags deadlines in danger and suggests how to recover.
- **Focus schedule**: turns your tasks into time-boxed work blocks.
- **Subtasks**: break big tasks into steps and track progress per task.

**Routines**
- **Habits** with daily streaks.
- **Milestones** (goals) with a progress bar you can move along.
- **AI assistant chat**: tell it what you're stuck on and get a concrete next step.

**Integrations**
- **Google Calendar**: sign in with Google to see upcoming events and push focus blocks to your calendar.
- **Works without an API key**: with no Gemini key, prioritizing, scheduling and chat fall back to built-in local logic, so the demo always runs.
- **Saved in your browser**: tasks, habits, goals and chat are kept in `localStorage`. "Reset Demo" restores the sample data.

**Design**
- 3D hero made with three.js and React Three Fiber, using refractive glass, a dial and orbiting droplets.
- Pinned, cinematic scroll: the ring moves aside and three story cards show your live numbers.
- Onyx & Champagne theme, Geist and Cormorant Garamond fonts, and a fine film grain.
- Fully responsive. It respects "reduce motion" and falls back to a still CSS ring when WebGL isn't available.

<p align="center">
  <img src="docs/dashboard.png" alt="Dashboard with glass stat cards, AI diagnostic panel, task list and assistant chat" width="72%" />
  &nbsp;
  <img src="docs/mobile.png" alt="Mobile view of the hero" width="22%" />
</p>

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript 5 |
| AI | Google Gemini via `@google/genai`, called from the server route `app/api/gemini` |
| 3D | three.js, `@react-three/fiber`, `@react-three/drei` |
| Motion | `motion` (Framer Motion) |
| Styling | Tailwind CSS 4 |
| Auth and calendar | Firebase Authentication (Google sign-in), Google Calendar API |
| Icons | lucide-react |
| Hosting | Vercel |

## Getting started

**Requirements:** Node.js 20 or newer, and npm.

```bash
git clone https://github.com/rawat-code/Deadline-Zero.git
cd Deadline-Zero
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app runs straight away with sample data and the local AI fallback.

### Turn on Gemini (optional)

```bash
cp .env.example .env.local
```

Then add your key from [Google AI Studio](https://aistudio.google.com/apikey):

```env
GEMINI_API_KEY=your_key_here
```

The key is only used on the server and never reaches the browser. Restart `npm run dev` after adding it.

### Google Calendar (optional)

1. Put your Firebase project's web config in `firebase-applet-config.json`.
2. In the Firebase console, enable **Google** under Authentication → Sign-in method.
3. Add every domain you run on (for example `localhost` and your Vercel domain) under Authentication → Settings → **Authorized domains**.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint checks |
| `npx tsc --noEmit` | Type check (`next build` skips type errors in this project) |

## Deploying to Vercel

1. Import the repository at [vercel.com/new](https://vercel.com/new), or run `npx vercel --prod` from the project folder.
2. Add `GEMINI_API_KEY` under Project → Settings → Environment Variables, then redeploy.
3. Add the Vercel domain to Firebase's authorized domains so Google sign-in works.

## Project structure

```
Deadline-Zero/
├── app/
│   ├── api/gemini/route.ts   # Server route: prioritize, schedule and chat with Gemini
│   ├── globals.css           # Theme tokens and glass, button and input styles
│   ├── layout.tsx            # Fonts and metadata
│   ├── page.tsx              # Dashboard: tasks, schedule, calendar, habits, goals, chat
│   └── icon.svg              # Favicon
├── components/
│   ├── hero/
│   │   ├── Hero.tsx          # Pinned scroll hero, copy and story cards
│   │   ├── GlassScene.tsx    # 3D glass ring scene (React Three Fiber)
│   │   └── HeroFallback.tsx  # CSS ring for reduced motion and no WebGL
│   └── ui/
│       ├── AmbientBackground.tsx
│       └── Reveal.tsx        # Fade-in-on-scroll wrapper
├── lib/
│   ├── firebaseAuth.ts       # Google sign-in with Calendar scope
│   ├── googleCalendar.ts     # Read and create calendar events
│   ├── seedData.ts           # Sample tasks, habits and goals
│   └── types.ts
├── docs/                     # README screenshots
├── firebase-applet-config.json
├── metadata.json
└── next.config.ts
```

## Contributing

1. Fork the repository and create a branch: `git checkout -b feature/your-feature`
2. Make your change and run `npm run lint` and `npx tsc --noEmit`
3. Open a pull request

## Security

See [SECURITY.md](SECURITY.md) for how to report a vulnerability.

## License

No license has been chosen yet, so all rights are reserved by the author. To allow reuse, add a `LICENSE` file (MIT is a common choice).

---

<p align="center">Built with Next.js, three.js and Google Gemini · <a href="https://deadline-zero-sigma.vercel.app">Live demo</a></p>
