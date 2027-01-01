# Windows XP–style developer portfolio

[![Project checks](https://github.com/Kidrah-kun/Windows_Portfolio/actions/workflows/checks.yml/badge.svg)](https://github.com/Kidrah-kun/Windows_Portfolio/actions/workflows/checks.yml)

[Open the portfolio](https://www.hardikhathwal.dev/) · React, TypeScript, Vite and Framer Motion

Explore projects, experience and certificates through a desktop interface. Open two windows, bring the first one forward, then minimize and restore it from the taskbar. On a phone, the same portfolio uses a [mobile layout](client/src/components/MobileShell.tsx).

[Try Shortlist](https://shortlist-three-pi.vercel.app/) · [Run an agent benchmark](https://agent-reliability-lab-three.vercel.app/)

## How the interface fits together

- [XPWindow](client/src/components/XPWindow.tsx) handles individual windows. [Taskbar](client/src/components/Taskbar.tsx) and [StartMenu](client/src/components/StartMenu.tsx) provide navigation.
- [Content loading](client/src/lib/content.ts) reads structured entries in [contents](client/src/contents/). Edit a project there before changing its React view.
- The [terminal](client/src/components/windows/TerminalContent.tsx) gives visitors a keyboard-driven way to explore the portfolio.

## Run locally

Use Node.js and npm. The application lives in `client/`.

```sh
cd client
npm ci
npm run dev
```

Open [localhost:8080](http://localhost:8080). From `client/`, run `npm run lint` for static checks. Run `npm run build` to check the production build.
