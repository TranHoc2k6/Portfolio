# Terminal Hacker: Digital Identity (portfolio)

Plain HTML, CSS and JavaScript. No build step, no dependencies. Fonts load from Google Fonts (system fonts are used as fallback).

## Run
Open `index.html` in a browser, or serve the folder (for example `python3 -m http.server`).

## Customise (search for `[` brackets)
- `index.html`: name, university, bio, goals, skills, projects, education, contact details.
- Projects: edit the `data-*` attributes on each `.project` (title, status, tech, description). Add `data-repo` and `data-live` URLs; empty ones are hidden in the modal.
- Images: replace the SVG placeholders in `assets/images/` (use your real photo for the profile) and `assets/cv-placeholder.pdf` with your CV.
- Terminal text: `js/terminal.js` (boot lines and commands).
- Colours and fonts: CSS variables at the top of `css/style.css`.

## Contact form
No backend is connected. Valid submissions open the visitor's email app (`mailto:`) using the address in the form's `data-to` attribute. To receive messages directly, connect a service such as Formspree.

## Files
`css/style.css` layout and components, `css/animations.css` effects, `css/responsive.css` breakpoints and reduced motion. `js/main.js` helpers, loader, particles; `js/interactions.js` theme, nav, scroll, cursor, tilt, form; `js/projects.js` filter and modal; `js/terminal.js` hero console.
