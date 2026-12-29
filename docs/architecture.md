# Architecture

```text
src/
  app/            Routes, metadata, API endpoints
  applications/   What is inside each window
  desktop/        Window manager, Dock, menu bar, Launchpad, Control Center, search, tab bar
  components/     Shared pieces: logo, icons, project covers
  content/        Text and project data
  config/         Site details, app list, server environment
  integrations/   GitHub and email, server only
  hooks/  lib/  styles/
```

## Windows

`desktop/reducer.ts` is a pure function that holds every rule: opening, focus, stacking, minimising, and the limit of four visible windows. `desktop/geometry.ts` does the arithmetic for placement, resizing, snapping and keeping windows reachable. Neither touches the DOM, so both are fully unit tested. `desktop/window.tsx` turns pointer and keyboard input into actions.

The first window's position is written in CSS that matches `defaultRect`, so the server's HTML is already in the right place and nothing jumps when React starts.

## Routes

Each app is a prerendered page. The server renders the first app into the HTML itself (`applications/load-view.tsx`); the others load when opened. After that the shell keeps the address bar in step using the browser's history. On a phone, Back returns to the previous screen. On a desktop, focusing windows does not fill up the history.

## Phone and tablet

Below 768 pixels wide or 500 pixels tall, the shell shows one app at a time with a header and tab bar. This is decided in CSS, so there is no flash of the wrong layout.

## Data

- **GitHub:** the browser calls `/api/github`, which keeps results in memory for an hour. Simultaneous visitors share one request. After a failure or rate limit it waits before retrying and serves the last good copy, or the committed snapshot.
- **Contact:** `/api/contact` validates with Zod, checks that the request comes from this site, uses a hidden trap field and limits each address. A failed delivery is reported as a failure and keeps the visitor's text.

Both caches and limits live in memory, so each ECS task has its own. That is fine at this size. If production grows past a few tasks, move the rate limit to a shared store or AWS WAF.

## Security headers

`next.config.ts` sets a Content Security Policy, HSTS, `nosniff`, frame blocking, a referrer policy and a permissions policy.

`script-src` allows inline scripts. Next.js places small bootstrap scripts in prerendered pages, and avoiding them needs a per-request nonce, which would turn every static page into a dynamic one. The site renders no HTML supplied by visitors or GitHub, so the prerendered pages were judged worth more. Everything else is limited to the site's own origin.

## Accessibility and motion

Windows are labelled regions with real buttons, menus follow the ARIA menu pattern, and closing a window returns focus to where it came from. Reduced motion follows the system and can be forced in Settings. The browser tests run axe on every page, in day and night, at three screen sizes.
