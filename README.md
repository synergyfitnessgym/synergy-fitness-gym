# Synergy Fitness Gym

Website for Synergy Fitness Gym (Silang, Cavite) — *Built on Strength, Driven by Synergy.*

Static site (HTML, CSS, JavaScript). No build step.

## Pages
`index.html` · `about.html` · `trainers.html` · `training.html` · `packages.html` · `join.html` · `terms.html` · `privacy.html`

## Run locally
Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

## Deploy (Cloudflare)
Configured in `wrangler.jsonc` (static assets from the project root; files listed in `.assetsignore` are not published).

```
npx wrangler deploy
```
