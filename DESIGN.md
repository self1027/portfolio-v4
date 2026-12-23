# Portfolio v4

**Idea:** "Crio sistemas que não te acordam de madrugada." The hero photo hides a portrait made of real Livro code, and a lens opens it. Each project is a world with its own color, typeface and something to play with.

## Tokens (`src/styles.css`)

- `--field` (soft blue) is the ground Murilo stands on in the hero and contact. It was picked against the warm skin and charcoal sweater in the photo.
- `--amber` marks: current section, found record, main hero button in dark. Never a page-wide ground, except as Integra's own world.
- Neutrals carry a slight blue tint. Fields and worlds have a calmer value in dark mode. Text stays at 4.5:1 or more.
- `murilo-cutout.webp` keeps the original photo's pixels and an 8-bit matte. The photo is 800px, so the file is upscaled to 1592px; a larger original would add real detail.
- Worlds are set by `data-world`: Livro (green, Zilla Slab), Integra (honey, Fredoka), MeganTrimmer (orange, Big Shoulders), Infinity (lilac, Pixelify Sans). Tabs, stages, tech tiles and case headers all read them.
- Gabarito for headings, Instrument Sans for text, JetBrains Mono for code. Fonts are self-hosted.
- Lucide outline icons at 1.75 stroke for the interface only (header, buttons).
- Tool and concept icons are one hand-drawn family in `src/data/icons.ts`, rendered by `StackIcon`. No brand colours, no pasted brand paths, no second style.
  - Grid 24 with 2 of padding. Keylines (stroke centre): circle 18, square 16, wide 18 x 14, hexagon 15.6 x 18. Large containers have a 2.5 corner radius; small parts get only the round join.
  - Stroke 1.5, round caps and joins, drawn at 24px so it matches the interface icons on screen. Small solid dots are the only filled ink.
  - Colour: `--tile-ink` line plus one flat `--tile-tint` layer (`--field`, mixed darker in dark mode so lines stay clear), without gradients or amber. The 34px `--tile` frame is the same in every state, theme and project stage.
  - Quiet trait per group: APIs are a closed shell with a sign inside; data has layers, one tinted; cloud has a status light (Nginx and Google Cloud carry their letter); messaging has tinted nodes; quality has a tinted piece inside a whole.
  - A new skill or tool needs a drawing first; `npm test` fails without one.

## Motion

| Moment | Why |
| --- | --- |
| Photo develops over the code, lens follows the pointer | The main idea |
| Stage opens from the chosen tab | Shows where the project came from |
| Stamp, queue, trim marks, game marks | Feedback from the demo |
| Paper against Livro race | Compares 5 min with 10 s at one scale |
| Theme opens from its button | Cause and effect |

Motion is always on, by the owner's choice: the site ignores the system's reduced-motion setting and has no switch. No animation library.

## Content rules

- Facts come from portfolio-v3 and the two CVs. Do not add numbers, clients or testimonials.
- The Integra scene is real: `src/lib/vlibras.ts` calls the public VLibras translator and drives its official player in an iframe, with no backend. The player (about 20 MB) loads right after the page, unless the visitor asked the browser to save data, and stays mounted behind the other projects. Sentences go one at a time and always end in punctuation, because the translator damages the last words without it.
- Demos that simulate a project say so. The 5 min to 10 s figure is a reported operational estimate.
- Every string exists in `pt-BR.json` and `en-US.json`.
- `src/data/stack.ts` links a tool to a project only when that project's page names it.
- `src/data/skills.ts` holds the skills section. Names match LinkedIn, each skill appears once, and every skill needs at least one partner (`npm test` checks this).

## Checks

`npm run build` (types and bundle) and `npm test` (game rules). `vercel.json` serves `index.html` for `/projects/*`.
