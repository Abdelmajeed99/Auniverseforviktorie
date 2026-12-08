# Viktorie — A Universe Made for You.

> *"Somewhere between a thousand stars, I found a reason to create one more."*

An immersive 3D fairytale interactive universe built with **React**, **TypeScript**, **Three.js / React Three Fiber**, **GSAP**, **Framer Motion**, and a procedural **Web Audio** nocturne soundscape—plus a built-in private **Personalization Studio** so every letter, flower, photograph, inside joke, song, color palette, typography pairing, and custom chapter can be customized without editing source code.

---

## Chapters & Interactive Experiences

1. **The Opening — *"A World That Was Waiting for You"***
   - Starlit midnight sky, drifting fireflies, distant garden silhouettes, and a 3D antique envelope sealed with a golden wax seal (`"To Viktorie..."`).
   - Clicking breaks the seal, unfolds the envelope flap in 3D, and reveals the welcome letter + `"Enter your universe ✧"`.
2. **The Garden of Little Things**
   - Explorable 3D moonlit courtyard with stepping stones, reflective pond water, brass lanterns, and five unique interactive 3D flowers:
     - **Flower I — The Little Things** (Velvet Burgundy Rose)
     - **Flower II — Her Smile** (Dusty Rose Peony)
     - **Flower III — Her Personality** (Lavender Star Iris)
     - **Flower IV — The Distance** (Midnight Compass Lotus with Egypt ↔ Czech Republic celestial arc)
     - **Flower V — The Wish** (Cream & Gold Moonlily)
   - Each flower blooms with its own 3D animation and synthesized chime. Custom flowers added in the Personalization Studio appear live in the 3D garden.
3. **The March 5th Constellation (`05 · 03`)**
   - Interactive 3D night sky constellation dedicated to March 5th. Lighting every star weaves golden filaments into a glowing 3D star-flower and reveals `"March 5th. The world got a little more interesting that day."`
4. **Pick a Petal**
   - Interactive 3D flower game where pulling each petal sends it fluttering onto the mossy glade with heartfelt/playful lines ending in `"Well... I think we both know how this flower feels."`
5. **The Little Memory Museum**
   - Vintage candlelit gallery frames with handwritten margin notes that open like an old leather photograph album—supporting uploaded photos, conversation screenshots, inside jokes, favorite songs, funny moments, quotes, and remembered details.
6. **A Postcard from Far Away**
   - 3D mouse-tilting & flippable European airmail postcard featuring a Bohemian moonlit cityscape and Czech Republic stamp on the front, and a handwritten letter & signature on the back.
7. **The Final Room — *"Just One More Thing"* & *"One last secret..."***
   - Glass conservatory dome with floating blossoms, candlelight candelabras, and a clickable 3D antique fairytale book revealing the final letter and `"Made with love, just for Viktorie. ♡"`.
   - Clicking `"One last secret..."` gathers thousands of tiny glowing blossoms in rose, gold, lavender, and cream to spell **`VIKTORIE`** in 3D space above `"Some people deserve flowers. You got an entire universe."`

---

## Private Personalization Studio (Creator Mode)

Open the **Personalization Studio** directly inside the website via:
- The **`Customize`** button in the top-right bar
- Pressing **`Ctrl + Shift + V`**
- Visiting **`/?creator=1`**

Inside the studio you can:
- Edit every letter, message, signature, and tagline
- Upload photos & conversation screenshots (compressed & stored locally in IndexedDB)
- Add/edit memories, inside jokes, quotes, and favorite songs
- Plant custom 3D flowers in *The Garden of Little Things*
- Customize *05 · 03* constellation stars and *Pick a Petal* lines
- Switch synthesized soundtracks (`Midnight Nocturne`, `Prague Rain`, `Starlight Music Box`) or upload your own MP3/WAV track / audio URL
- Customize theme colors & serif/handwritten typography pairings
- Add new custom scenes/chapters
- Hide the `Customize` button from guest view before sharing, and **Export / Import** the entire universe (including media) as a portable `.json` bundle.

---

## Running & Testing

```bash
npm install
npm run dev          # Starts Vite client (:5173) & optional letter backend (:3001)
npm test             # Runs Vitest unit tests
npm run test:server  # Runs Node backend tests
npm run build        # TypeScript check (tsc -b) + Vite production build
```
