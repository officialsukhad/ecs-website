# Editing the content

All text lives in `src/content` and `src/config`, separate from the interface.

| To change                              | Edit                        |
| -------------------------------------- | --------------------------- |
| Name, email, links, page description   | `src/config/site.ts`        |
| Introduction, interests, current focus | `src/content/profile.ts`    |
| Projects                               | `src/content/projects.ts`   |
| Experience                             | `src/content/experience.ts` |
| Skills                                 | `src/content/skills.ts`     |
| App names and order                    | `src/config/apps.ts`        |

Unit tests check that related projects exist and that academic details stay out of the site. Run `npm test` after editing.

## Resume PDF

Put the file at exactly this path, then rebuild:

```text
public/resume/sukhad-sahay-resume.pdf
```

The Download button appears once the file exists. Until then the Resume app shows a page built from the content files, which visitors can print or save as a PDF.

## Projects

Add an entry to `src/content/projects.ts`. `repo` is the GitHub repository name; stars and dates are then filled in automatically. Set `status` or `liveUrl` only when they are true and checked. A new `slug` creates `/projects/<slug>`, its metadata and its sitemap entry.

## Which repositories the GitHub app shows

Every public repository that is not a fork, except the names in `HIDDEN` in `src/integrations/github.ts`: `exp`, `claude_test`, `Test_Repo`, `go-go-go` and `github-activity`. They are experiments, empty, or automated.

`src/content/github-snapshot.json` is the saved copy shown when GitHub cannot be reached. It carries its own date, which the app displays.

## Artwork

- Wallpapers: `tools/wallpaper/folds.py` draws the default one. `render.py` draws Terraces and `export.py` creates its web sizes.
- Icons and the social preview: `node scripts/generate-brand-assets.mjs`.
