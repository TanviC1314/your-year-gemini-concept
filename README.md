# Your Year, Your Growth

## ▶ [Open the live demo](https://tanvic1314.github.io/your-year-gemini-concept/)

A concept prototype of a year-end reflection feature in a Gemini-style interface:
**Reflect → Recognise → Grow → Plan**, plus a chat about the year and a shareable recap.

It is an independent concept, **not a Google product**, and is not connected to Gemini or any
Google account. Chat replies and roadmap suggestions are prewritten or assembled from the
prototype's own data.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:5181. `npm run build` type-checks and builds.

## Data

- `src/data/personal.ts`: built only from background details provided by Tanvi. No months or
  conversations are filled in; months can be added in the app.
- `src/data/sample.ts`: "Sam", an invented person, to show the feature works for someone else.

Only completed entries are counted or shareable as achievements. Recaps never include evidence
or chat text. Edits stay in the browser's local storage (Privacy and data → Reset).

## Layout

`src/views` one file per screen · `src/state/store.tsx` state and data controls ·
`src/lib` roadmap, simulated answers and recap drawing.
