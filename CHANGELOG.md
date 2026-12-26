# Changelog

What changed in Major Eye Test, newest first.

## Unreleased

### Added

- One workspace for the website (`apps/web`) and the Carotte design system (`packages/carotte`), with every package locked to an exact version.
- The website's shell: Astro 7 with its Node server, React 18, Carotte's styles, and fonts served from the site itself.
- The device's theme: high contrast first, then dark, otherwise light. It's set before the page appears.
- Carotte's icons for browser tabs and phone home screens.
- A private page at `/dev/components` that shows every Carotte component in every state. The live build leaves it out.
- Made-up samples for that page, in `fixtures/components.json`.
