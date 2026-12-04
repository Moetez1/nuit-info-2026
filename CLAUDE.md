# Nuit de l'Info 2026: hackathon project

## Event context
- **Nuit de l'Info 2026**: a national French student hackathon. It runs **Thu 3 Dec 2026, 16:39 → Fri 4 Dec 2026, 08:01** (local time UTC+1). At 08:01 the code is frozen. Nothing ships after that.
- One **secret main subject** (a web app, proposed by a nonprofit and usually about a social issue) is revealed at 16:39. Paste it into `docs/SUJET.md` as soon as it lands.
- On top of the subject, the team picks **up to 5 défis** from sponsors (list: https://www.nuitdelinfo.com/defis). Each défi has its **own brief, judging rules and deliverable format**. Copy each chosen brief into `docs/defis/<name>.md` and follow it to the letter.
- The jury **visits a live URL**, so the site must be deployed and reachable at all times. Deploy early, then redeploy often.
- Help: the official Discord, https://discord.gg/JpXAz7A

## Decisions taken (night of 3 Dec)
- Team **EPI_CyberStein**. National subject chosen: **n° 1, the museum of human achievements 2006–2046** (3 subjects were offered; see `docs/SUJET.md`).
- Défi worked here: **« Copilote Responsable »** (École Polytechnique de Sousse), brief and checklist in `docs/defis/copilote-responsable.md`. The README maps every requirement to where it is met.
- AI: **Google Gemini API** (free tier, model `gemini-3.5-flash-lite` by default, env `GEMINI_MODELE`), called only from `server/` (Vercel function `api/index.ts`). Key `GEMINI_API_KEY` in `.env.local` (set with `scripts/definir-cle.ps1`), Vercel secret in production. The in-browser WebLLM approach was tried and dropped (GPU resets on integrated GPUs, 1 GB download, weak small models).
- AI must be proven: live test battery `npm run eval:ia` (real API) on top of unit tests with a fake model.
- Hosting: **Vercel** (static site + one function), deployed with `scripts/deployer.ps1` (no GitHub remote; git stays local).
- Design: `docs/DESIGN.md` v2 "la nuit au musée": dark night palette with a moon-yellow accent, interactive three.js time corridor (2006 to 2046) driven by scroll, the composed visit lights up in 3D.
- Copy rules from the user: short plain sentences, NO em dashes, guillemets, curly quotes, ellipsis characters, emojis or fancy symbols. French accents are kept.
- Code rules from the user: NO comments in code. Each source file starts only with the header: `Musée des réussites 2006-2046 / Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.`

## Priorities (in order)
1. **A deployed, working app** that clearly answers the subject. A rough feature that is live beats a perfect one that isn't.
2. **Polish**: it must not look generic or "AI-made" (see Design rules).
3. **Défi criteria**: tick every requirement of each chosen défi explicitly, and list them in the README.
4. **Accessibility and performance**: semantic HTML, keyboard navigation, contrast, a light bundle. Most défis reward these.

## Stack
- Vite + React + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`)
- shadcn/ui components (`npx shadcn@latest add <component>`)
- lucide-react for icons
- Git is **local only** (no GitHub remote). Deploy target is still to decide: most likely the hosting space the campus provides (upload `dist/` after `npm run build`). If a GitHub remote is added later, `.github/workflows/deploy.yml` already deploys to GitHub Pages on push to `main`.
- Keep the app a static SPA unless the subject truly needs a server. Static `dist/` uploads to any hosting.

## Commands
- `npm run dev`: dev server on http://localhost:5173 (preview config "dev" in `.claude/launch.json`)
- `npm run build`: type-check + production build (run it before every push; it must pass)
- `npm run preview`: serve the production build locally

## Design rules (so it doesn't look sloppy)
- Load the **frontend-design** skill before building or restyling any UI.
- Choose a clear visual direction for the subject (palette, typography, tone) and write it in `docs/DESIGN.md` before building screens. Keep to it everywhere.
- No default "purple gradient + Inter + centered card" look. Use a deliberate font pairing, a restrained palette with one accent colour, real spacing scales and real content (no lorem ipsum).
- Every screen needs empty, loading and error states. It must also be responsive (check at 375px and at desktop width).
- Verify visually with the preview tools (screenshot) after UI changes. Don't assume it looks right.

## Skills and MCP servers (use them)
- **frontend-design** (built-in): read it before building any screen. It sets the visual direction.
- **shadcn** (`.claude/skills/shadcn`): adding, composing and theming components. Prefer existing shadcn components over hand-rolled ones.
- **web-design-guidelines**: run it as a UI review pass before each deploy.
- **accessibility**: WCAG 2.2 audit. Run it before the final submission, and whenever a défi mentions a11y or UX.
- **core-web-vitals** and **vercel-react-best-practices**: performance and eco-design défis, plus final optimisation.
- MCP **context7**: up-to-date docs for any library (use it instead of guessing APIs).
- MCP **shadcn**: search and install components and blocks from registries.
- MCP **chrome-devtools**: Lighthouse audits (a11y, SEO, best practices), performance traces, throttling and emulation. Use it to prove a11y and perf scores for défis.
- Built-in browser preview tools: screenshots, clicks, console logs during development.

## Workflow rules
- Commit small and often (local git) with clear messages. Rebuild and redeploy `dist/` after each meaningful step.
- Keep `README.md` current: team, subject summary, chosen défis and how each is satisfied, live URL, how to run.
- Windows machine, PowerShell shell. Use `npm`, not `pnpm`/`bun`.
- Never commit secrets. API keys go in `.env.local` (gitignored). A static site cannot hide keys, so anything that needs a secret needs a backend or serverless function.
