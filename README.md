# Vladislav portfolio

A homepage-only React + TypeScript + Vite portfolio.

## Development

- `npm install`
- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm test`

## Structure

- `src/components/hero/HeroHeading.tsx`: homepage, navigation and scroll control.
- `src/styles/homepage.css`: homepage styles and responsive behavior.
- `public/assets`: the original artwork, signature, cloud transition, valley and Inter fonts.
- `public`: custom VH favicon files.

The homepage is mounted directly at `/`. Old template URLs resolve to `/`; no legacy pages are bundled. About, Projects, Experience and their related CTAs retain their appearance but are inactive until real sections are added. Let's Connect opens `mailto:hoilavladislav@gmail.com`. Scroll to Explore moves to the existing cloud transition.

Future sections can be added as React components beneath the hero. Enable their navigation links only when their targets exist. Keep the artwork and its sizing intact.
