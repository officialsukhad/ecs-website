# sukhad.online

The portfolio of [Sukhad Sahay](https://www.sukhad.online), built as a macOS-style desktop in the browser. Every section is an app: it opens in a window you can drag, resize, minimise and stack. On a phone the same apps become full-screen pages behind a tab bar.

## Screenshots

|                                                     |                                                         |
| --------------------------------------------------- | ------------------------------------------------------- |
| ![Desktop by day](docs/screenshots/desktop-day.jpg) | ![Desktop by night](docs/screenshots/desktop-night.jpg) |
| ![Projects app](docs/screenshots/projects.jpg)      | ![Launchpad](docs/screenshots/launchpad.jpg)            |

![On a phone: home, projects and experience](docs/screenshots/mobile.jpg)

## What is in it

- **Apps:** About, Projects, Experience, Skills, GitHub, Terminal, Resume, Contact and Settings. Each has its own URL, so `/projects/safezone` opens straight into that project and works without JavaScript.
- **Window manager:** drag, eight-way resize, edge snapping, maximise, minimise to the Dock, stacking, and a limit of four visible windows. Everything also works from the keyboard and the Window menu.
- **Search:** <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> finds apps, projects and actions.
- **Live data:** public GitHub repositories and activity, cached on the server with a saved copy for outages.
- **System details:** Launchpad, a Control Center, desktop widgets, a right-click menu, and light and dark appearances with two original wallpapers.

## Technology

| Area      | Choice                                                                  |
| --------- | ----------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, standalone output), React 19, strict TypeScript |
| Interface | Tailwind CSS 4, Motion, Lucide icons, self-hosted fonts                 |
| Data      | GitHub REST API, Resend for contact email, Zod validation               |
| Quality   | ESLint, Prettier, Vitest, Testing Library, Playwright, axe              |
| Delivery  | Docker, GitHub Actions, AWS ECS on Fargate                              |

[docs/architecture.md](docs/architecture.md) explains how the pieces fit. [docs/content.md](docs/content.md) explains how to edit the text and add the resume PDF.

## Local installation

You need Node.js 26 LTS (22.13 or newer also works).

```bash
git clone https://github.com/officialsukhad/ecs-website.git
cd ecs-website
git switch staging   # or the branch you want to review
npm install
npm run dev
```

Open <http://localhost:3000>. No accounts, keys or environment variables are needed.

To run the production build instead:

```bash
npm run build
npm run start
```

## Development commands

| Command             | What it does                                                   |
| ------------------- | -------------------------------------------------------------- |
| `npm run dev`       | Development server with hot reload                             |
| `npm run build`     | Production build                                               |
| `npm run start`     | Serves the production build on <http://localhost:3000>         |
| `npm run lint`      | ESLint, with no warnings allowed                               |
| `npm run format`    | Formats every file with Prettier                               |
| `npm run typecheck` | TypeScript                                                     |
| `npm test`          | Unit and component tests                                       |
| `npm run test:e2e`  | Browser tests on desktop, tablet and phone sizes. Build first. |
| `npm run check`     | Everything above except the browser tests, in one go           |

The first browser test run needs a browser: `npx playwright install chromium`.

## Environment variables

All optional. Copy `.env.example` to `.env.local` to set them locally.

| Variable             | Purpose                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| `APP_ENV`            | `local`, `staging` or `production`. Staging asks search engines to stay away.                       |
| `GITHUB_TOKEN`       | Raises the GitHub API limit from 60 to 5,000 requests an hour. Public read access is enough.        |
| `RESEND_API_KEY`     | Sends contact form messages through [Resend](https://resend.com).                                   |
| `RESEND_FROM_EMAIL`  | Sender address, on a domain verified in Resend.                                                     |
| `CONTACT_TO_EMAIL`   | Where contact messages arrive.                                                                      |
| `TRUSTED_PROXY_HOPS` | Proxies in front of the app, used to find the visitor's address for rate limiting. 1 behind an ALB. |

The contact form appears only when all three email values are set. Until then the Contact app opens the visitor's own email app, so there is never a form that goes nowhere. Every value is read on the server and none reaches the browser.

## Docker

```bash
docker build -t ecs-website .
docker run --rm -p 3000:3000 ecs-website
```

Or, with the same restrictions used in production (read-only filesystem, no capabilities):

```bash
docker compose up --build
```

Both serve <http://localhost:3000>. The image contains only the compiled server and static files, runs as an unprivileged user, and reports its health at `/api/health`.

## Git workflow

```text
feature branch ──PR──▶ staging ──review on staging.sukhad.online──PR──▶ main
```

1. Branch from `staging`.
2. Open a pull request into `staging`. CI runs on it.
3. After approval and merge, the staging service deploys (once AWS is configured).
4. When staging looks right, open a pull request from `staging` into `main`. CI rejects any other source branch.
5. Merging into `main` deploys production.

Nobody pushes directly to `staging` or `main`.

## Staging and production

|                | Staging                         | Production                  |
| -------------- | ------------------------------- | --------------------------- |
| Branch         | `staging`                       | `main`                      |
| URL            | <https://staging.sukhad.online> | <https://www.sukhad.online> |
| Fargate size   | 0.25 vCPU, 512 MB               | 0.5 vCPU, 1 GB              |
| Search engines | Blocked                         | Allowed                     |

Each has its own ECS service, task definition, IAM role, log group, secret and GitHub environment. They share nothing at runtime.

## AWS ECS deployment

**Nothing is deployed yet.** The workflows are ready but switched off until the AWS side exists. [docs/deployment.md](docs/deployment.md) lists every resource to create, in order, with rollback instructions.

## GitHub Actions setup

- [`ci.yml`](.github/workflows/ci.yml) runs on every pull request: formatting, lint, types, unit tests, browser tests, and a container build that is started and checked.
- [`deploy.yml`](.github/workflows/deploy.yml) runs on pushes to `staging` and `main`. It repeats CI, then deploys only if `DEPLOY_STAGING_ENABLED` or `DEPLOY_PRODUCTION_ENABLED` is `true`.

AWS access uses short-lived OIDC tokens, so no AWS keys are stored in GitHub. The variables to set are in [docs/deployment.md](docs/deployment.md#4-configure-github).

## Troubleshooting

| Symptom                                         | Cause and fix                                                                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `EADDRINUSE` on start                           | Something else uses port 3000. Set another with `PORT=3001 npm run start` (PowerShell: `$env:PORT=3001; npm run start`). |
| Page loads without styles after a rebuild       | An older `npm run start` is still running against files that were replaced. Stop it and start again.                     |
| "No production build found"                     | Run `npm run build` before `npm run start`.                                                                              |
| GitHub app says it is showing a saved copy      | GitHub is unreachable or its hourly limit was reached. It retries by itself. A `GITHUB_TOKEN` raises the limit.          |
| Contact shows an email button instead of a form | One of the three email variables is missing.                                                                             |
| Resume has no download button                   | Add the PDF as described in [docs/content.md](docs/content.md#resume-pdf) and rebuild.                                   |
| Browser tests cannot find a browser             | Run `npx playwright install chromium`, or set `PLAYWRIGHT_CHROMIUM_PATH`.                                                |

## Credits

Wallpapers, icons, logo and project art are original to this repository; the programs that draw the wallpapers are in [`tools/wallpaper`](tools/wallpaper). On a Mac the site uses the system font; elsewhere it uses [Inter](https://github.com/rsms/inter) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), bundled under the SIL Open Font License. Interface icons are from [Lucide](https://lucide.dev) (ISC). This is an independent project and is not affiliated with Apple.
