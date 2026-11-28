# Vlad Hoila portfolio

A homepage-only React + TypeScript + Vite portfolio.

## Development

- `npm install`
- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm test`

## Structure

- `src/components`: homepage sections, navigation, project presentation, experience, and contact.
- `src/styles`: shared homepage, responsive, mobile, and theme styles.
- `public/assets`: artwork, project previews, icons, and fonts.
- `public/robots.txt`, `public/sitemap.xml`: production crawl configuration for `https://vladhoila.com`.
- `index.html`: initial-response metadata and structured data.

The portfolio is mounted at `/`. Navigation links move between the homepage sections, and retired template paths resolve to the canonical homepage. Production metadata, social previews, and structured data use `https://vladhoila.com/`.
