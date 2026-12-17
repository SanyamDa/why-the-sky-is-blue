# Why the sky is blue but sunsets are red

An interactive explainer. Drag the sun through a simulated atmosphere and watch the sky change from blue at noon to red at sunset, then play with the pieces that cause it: how air scatters each colour, why the sky isn't violet, and why sunlight turns red after a long trip through the air.

**Play it:** https://sanyamda.github.io/why-the-sky-is-blue/

## What's inside

- **The sky simulation** at the top. It runs live in your browser. It traces sunlight through a round atmosphere, including scattering by air and haze and absorption by ozone, and turns the result into on-screen colour.
- **A light-scattering toy.** Change how thick the air is and how big the particles are.
- **"Why not violet?"**, a step-by-step chart of sunlight, scattering and how our eyes see colour.
- **A sunset path diagram** showing how far sunlight travels through air at sunset.
- **A Mars question** to try at the end.

## Built with

- Plain HTML, CSS and JavaScript. No frameworks, libraries or build step.
- Fonts: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) and [Newsreader](https://fonts.google.com/specimen/Newsreader), from Google Fonts (SIL Open Font License).
- Written with help from Claude, Anthropic's AI assistant.

## How to run it

Open `index.html` in a browser. Or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## Files

| File | What it does |
|---|---|
| `index.html` | The page and all its text |
| `styles.css` | The risograph-print look |
| `color.js` | Turning light spectra into screen colours |
| `sky.js` | The sky simulation |
| `main.js` | The smaller interactives |
| `FACTS.md` | Every claim on the page and its source |

## Credits and sources

The physics and colour maths come from published work. Every claim on the page is sourced in [`FACTS.md`](FACTS.md), and the sources are also listed at the bottom of the page. The main ones:

- Nishita et al. (1993): the single-scattering sky model
- Hillaire (2020): the ozone absorption values
- Wyman, Sloan & Shirley (2013): the colour-matching curves
- Hansen & Travis (1974): Rayleigh scattering
- Kasten & Young (1989): the air-mass formula

## License

[MIT](LICENSE)
