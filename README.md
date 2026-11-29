# DeepTea Portfolio — React

React + Vite rebuild of https://deeptea.framer.website/

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in /dist
```

## Edit content

Everything (copy, links, project cards, images) lives in `src/data/site.js`.
Card layout per project: `feature` (full-width, colored), `square` (half), `wide` (full banner), `small` / `large` (⅓ / ⅔ row).

## Notes

- Images, the hero video and the Bohemian Soul font still load from your Framer CDN. Before shutting down the Framer site, download them into `/public` and update the URLs.
- Pages: `/` (home) and `/about` live in `src/pages/`. Project cards and Resume still link to the live Framer pages.
- The "My Journey" intro on About repeats the Yoda Philosophies text (same as the live site) — replace it in `site.js`.
- The contact form opens the visitor's mail client (no backend). Swap `onSubmit` in `Contact.jsx` for Formspree/Netlify Forms to collect submissions.

## Deploy

Vercel or Netlify: import the repo; build command `npm run build`, output `dist`. `vercel.json` / `public/_redirects` make `/about` work on refresh.
