# Your Year, Your Growth

## ▶ [Open the live demo](https://tanvic1314.github.io/your-year-gemini-concept/)

A concept prototype of one feature inside a Gemini-style interface: **Your Year in Review**.
It opens as a full-screen story in six slides: opening, year at a glance, how far you have come,
a month chart, a view-only glance at next year (with a way into chat) and a shareable recap. Move with scroll, trackpad, swipe, arrow keys or the Previous and Next buttons.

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

- `src/data/personal.ts`: built only from background details provided by Tanvi. No conversations
  are filled in. The months are **placeholders**, not real dates: they only draw the month chart and are left
  off shared recaps unless an entry's month is changed by editing it.
- `src/data/sample.ts`: "Sam", an invented person, to show the feature works for someone else.

Only completed entries are counted or shareable as achievements. Recaps never include evidence
or chat text. Edits stay in the browser's local storage (Settings and data → Reset).

## Layout

`src/App.tsx` Gemini home with the single feature entry · `src/story` the story and its slides ·
`src/components` cards and chat · `src/state/store.tsx` state and data controls ·
`src/lib` roadmap suggestions, simulated answers and recap drawing. Add `#year` to the address to open the story.
