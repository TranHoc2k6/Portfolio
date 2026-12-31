# Beyond the Starry Night
A Van Gogh inspired single-page portfolio in HTML5, CSS3 and vanilla JavaScript. Fonts come from Google Fonts.

## Run
Open `index.html` in a browser, or run `python3 -m http.server` here and visit http://localhost:8000.
The Starry Gate intro (`js/gate.js`, `js/quiz.js`, `css/gate.css`, GSAP in `js/gsap.min.js`) runs on every load while `ALWAYS_SHOW_INTRO = true` (index.html). Set it to `false` to show it on the first visit only; `?intro=1` replays, `?intro=reset` clears `gateSeen`. Use Replay intro in the footer to see it again.

## Files
- `index.html`: content
- `css/style.css`: design, animations, responsive rules
- `js/projects.js`: project data
- `js/main.js`: interactions
- `css/hero.css`, `js/hero.js`: swirling Hero background (WebGL)
- `js/painting.js`: the painting as a data URI
- Artwork: Vincent van Gogh, The Starry Night (1889), public domain
- `assets/images/`, `docs/cv.pdf`: portrait and CV (both placeholders)

## Customize before submitting
- Every `[...]` placeholder in `index.html` and `js/projects.js`
- The portrait (both `src` attributes) and `docs/cv.pdf`
- The skills list in `js/main.js` (keep only what you know), goals and subtitle
- Contact details: turn them into real links

## Interactive features
Intro with skip, parallax, mobile menu, light mode, scroll reveal, active navigation, skill filter and palette,
project filter, tilt and modal, form validation, CV download, back to top, sunflower easter egg (5 clicks).

## Rubric checklist
| # | Criterion | Where |
|---|---|---|
|1|Header, navbar, banner|Navbar and hero|
|2|Introduction|Hero and About (needs your details)|
|3|Career goals|Horizon section|
|4|Skills|Palette|
|5|Education, experience|Journey (needs your details)|
|6|Two projects|Masterpieces (needs real data, images, links)|
|7|Certificates, hobbies|Gallery, shows "Chưa có"|
|8|Semantic HTML|header, nav, main, section, article, footer|
|9|Layout|Flexbox and Grid|
|10|Visual design|Shared colour variables and fonts|
|11|Responsive|900px and 480px breakpoints|
|12|CSS3|Hover, transition, transform, keyframes|
|13|JavaScript|DOM and event listeners|
|14|Interactive functions|List above|
|15|Contact form|Validated in JavaScript; does not send|
|16|Clean code|Shared helpers, consistent naming|
|17|Organization|Separate css, js, assets, docs|
|18|Personalization|**Not met until you replace the placeholders**|
|19|Creativity|Painted intro, palette, museum gallery|

## Living museum layer
`css/museum.css` and `js/museum.js`: rooms, scroll camera, transitions, diary, goal stars, journey stops. Set `CONTACT_EMAIL` in `js/museum.js`.

## Falling art
`js/falling.js`: edit `CONFIG` at the top (count, speed, wind, rotation, opacity, glow, radius, mobile count).

## Starry Night mode
`js/daynight.js` and `css/daynight.css`; the painting grade is in the shader in `js/hero.js`. Saved in localStorage key `theme`.

## Living portrait
`css/living.css`, `js/living.js`, portrait renderer in `js/hero.js`. To show your own photo, change the `img` src and remove `data-live="painting"`.
