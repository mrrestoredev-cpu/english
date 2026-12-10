# English Kids 🦉

**Learn English the Fun Way! · Học tiếng Anh mỗi ngày theo cách vui nhộn.**

A free, ad-free English vocabulary website for Vietnamese children aged 6–12, with picture flashcards, pronunciation, quizzes and progress tracking. Built with Astro, TypeScript and Tailwind CSS as a fully static site for Cloudflare Pages.

- **1000 words across 36 topics at 3 levels** (Beginner/Starters, Elementary/Movers, Intermediate/Flyers). Each word has a Vietnamese translation, IPA, a picture, and an example sentence with its translation
- Flashcards: flip, previous/next, swipe, keyboard shortcuts, "mark as learned"
- Warm, natural pronunciation: about 2,100 pre-recorded MP3s (every word, example sentence and grammar sentence) made with the open-source Kokoro voice model. The browser's own voice (Web Speech API) is the fallback
- Speaking practice: the child taps the microphone and reads the word or sentence aloud. The app grades it (well done / almost / try again, with a score out of 100) and underlines the words it didn't catch
- Grammar: 8 Cambridge Starters lessons (am/is/are, a/an, plurals, this/that/these/those, there is/are, have/has, can/can't, in/on/under). Each has a picture rule table, spoken examples, and scored practice with 4 exercise types: fill the gap, build the sentence, match the picture, and say the sentence
- **Spelling practice** (`/spelling`, the “Điền chữ” tab next to the quiz): look at the picture, hear the word, then tap letter tiles (or type) to fill the gaps. Three levels: 1 missing letter, 2–3 missing letters, or the whole word from shuffled letters. A first wrong attempt gets one retry, which keeps the correct letters. Misspelled words go into today’s review. Each lesson page has a “Luyện viết” button
- **Smart review (spaced repetition)** (`/review`): Leitner boxes with intervals of 1, 3, 7, 14, 30 and 60 days. Learned words and quiz mistakes are scheduled automatically. Each session has up to 15 auto-graded questions, and the question type gets harder as a word moves up the boxes (picture → meaning → listening). A wrong answer sends the word back to box 1 and repeats it later in the same session. The number of due words shows as a badge on “Góc học tập” and on a dashboard card
- **Voice settings** (🔊 in the header): choose between 3 natural AI voices (Heart, the warm default female voice; Bella, a bright female voice; Michael, a calm male voice) or the device’s own voice, plus a reading speed (slow, normal, fast). Saved per device and applied to every listen button
- **Alphabet** (`/alphabet`): 26 letters with letter-name IPA, a recorded letter name, an example word with picture and audio, and a 10-round game (listen and pick the letter, match small to capital, pick the first letter of a word)
- **IPA sounds** (`/ipa`): 45 American-English sounds grouped into short vowels, long vowels, diphthongs, r-vowels and consonants. Each card has an example word with the letters that make the sound highlighted, audio, and a Vietnamese pronunciation tip. A “read the IPA, pick the word” game draws on all 1000 words
- Multiple-choice quiz with 4 question types (picture, meaning, English word, listening)
- A learning dashboard (words learned, lessons done, streak, last 7 days, recent activity, quiz history)
- Vietnamese/English interface (Vietnamese by default)
- No accounts, tracking, ads or chat. Progress stays in the browser (LocalStorage)

---

## 1. Prerequisites

| Tool | Version |
| --- | --- |
| Node.js | **22.23.4+** (Astro 7 needs it; **24 LTS** is recommended, see `.nvmrc`) |
| npm | 9.6.5+ (comes with Node) |
| Git | any recent version |

### macOS install

```bash
# 1. Homebrew (skip if installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 2. nvm + Node 24
brew install nvm
mkdir -p ~/.nvm
echo 'export NVM_DIR="$HOME/.nvm"; . "$(brew --prefix nvm)/nvm.sh"' >> ~/.zshrc
source ~/.zshrc
nvm install 24
nvm use        # reads .nvmrc in the project folder
node -v        # v24.x
```

> If `node -v` still shows an old version, run `nvm alias default 24` and open a new terminal.

## 2. Installation

```bash
git clone <your-repo-url> english-kids
cd english-kids
nvm use
npm install
```

## 3. Local development

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload at http://localhost:4321 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run check` | TypeScript and Astro diagnostics (`astro check`) |
| `npm run validate` | Validate vocabulary data (fields, duplicates, images, minimum counts) |
| `npm run images` | Regenerate the SVG illustrations, the OG image and the touch icon from the data |
| `cd tools/tts && npm install && npm run generate` | Generate pronunciation MP3s for new or changed words (see “Pronunciation audio”) |

Before you push, run `npm run validate && npm run check && npm run build`.

## 4. Project architecture

```
.
├── astro.config.mjs          # static output, Tailwind (Vite plugin), sitemap
├── wrangler.toml             # Cloudflare Workers static-assets config ([assets] directory = dist)
├── .nvmrc                    # Node 24
├── public/
│   ├── _headers              # security headers + caching for Cloudflare Pages
│   ├── robots.txt
│   ├── favicon.svg
│   └── images/
│       ├── logo.svg, og-image.png, apple-touch-icon.png
│       ├── illustrations/    # hero.svg + category-<slug>.svg
│       ├── grammar/          # generated scene SVGs (count, in/on/under, near/far, can ✓/✗…)
│       └── vocabulary/<category>/<word>.svg   # 1000 generated illustrations (emoji, drawn shapes, calendar pages, numbers)
│   └── audio/<category>/<word>[-example].mp3  # natural-voice recordings + manifest.json
│   │   └── sentences/…mp3            # grammar sentences
├── tools/tts/                # offline voice generator (own package.json, not installed by the site build)
├── scripts/
│   ├── generate-vocab-images.mjs   # builds the SVG/PNG assets from the data
│   └── validate-data.mjs           # data integrity checks
└── src/
    ├── components/           # Header, Footer, Button, Card, CategoryCard, VocabularyCard,
    │                         # ProgressBar, QuizQuestion, LanguageSwitcher, T (bilingual text)
    ├── layouts/MainLayout.astro    # <head>, SEO/OG meta, header/footer, toast region
    ├── pages/
    │   ├── index.astro             # /
    │   ├── learning.astro          # /learning   (dashboard)
    │   ├── vocabulary/index.astro  # /vocabulary
    │   ├── vocabulary/[slug].astro # /vocabulary/<category>  (flashcards)
    │   ├── review.astro            # /review  (spaced repetition)
    │   ├── spelling.astro          # /spelling  (fill in the missing letters)
    │   ├── alphabet.astro          # /alphabet
    │   ├── ipa.astro               # /ipa
    │   ├── grammar/index.astro     # /grammar
    │   ├── grammar/[slug].astro    # /grammar/<lesson>  (rule, examples, practice)
    │   ├── quiz.astro              # /quiz  (?category=<slug> preselects a topic)
    │   ├── parents.astro           # /parents
    │   └── 404.astro
    ├── data/
    │   ├── categories.json + categories.ts
    │   ├── vocabulary/<category>.json + vocabulary.ts
    │   ├── grammar.ts              # grammar lessons, exercises and scene recipes
    │   └── phonics.ts              # alphabet + IPA sound chart (example words checked at build)
    ├── i18n/ui.ts            # every interface string in vi + en
    ├── scripts/              # browser code (vanilla TS, bundled by Vite)
    │   ├── global.ts         # language switch, mobile menu, speak buttons, progress hydration
    │   ├── i18n.ts           # getLang / setLang / bilingual HTML helpers
    │   ├── progress.ts       # LocalStorage store (sanitizes stored data)
    │   ├── speech.ts         # plays recordings, falls back to speechSynthesis
    │   ├── speaking.ts       # microphone practice (SpeechRecognition) + panel UI
    │   ├── pronunciation.ts  # pure grading logic (normalise, homophones, LCS alignment)
    │   ├── flashcards.ts     # lesson page
    │   ├── quiz.ts           # quiz engine + UI
    │   ├── grammar-practice.ts # grammar exercises (choose / order / picture / speak)
    │   ├── pick-game.ts      # small reusable 4-option game (alphabet + IPA pages)
    │   ├── review.ts         # spaced-repetition session (/review)
    │   ├── spelling.ts       # fill-in-the-missing-letters game (/spelling)
    │   ├── dashboard.ts      # /learning
    │   └── toast.ts
    ├── styles/global.css     # design tokens (@theme) + component classes
    └── types/index.ts        # shared TypeScript types
```

### Key decisions

- **Static first.** Every page is pre-rendered HTML, and each page only gets the JavaScript it needs. No server, database or adapter is involved.
- **Lazy word data.** Lesson pages embed only their own topic. The quiz and dashboard fetch `/data/words.json` (all 1000 words, without the example fields: about 200 KB, or 35 KB gzipped), which is built by `src/pages/data/words.json.ts` and cached by the browser.
- **Bilingual without a flash.** Every interface string is rendered in both languages (`<T k="..."/>`) and CSS hides the inactive one, based on `html[data-lang]`. A small inline script in `<head>` applies the saved language before the first paint. Text created at runtime uses `bi()`, which produces the same two-span markup, so switching language never needs a re-render. English learning content is never translated away.
- **Design system.** `src/styles/global.css` defines the tokens: colours (`brand` blue, `leaf` green, `sun` yellow, `tangerine` orange, `ink` neutrals), a fluid type scale (`text-display`, `text-h1`…), radii and shadows. It also defines the reusable classes `.btn-*`, `.card`, `.section`, `.eyebrow` and so on. Nunito (variable) is self-hosted through `@fontsource-variable/nunito` and includes the Vietnamese subset, so the site makes no requests to Google Fonts.
- **Progress storage.** `src/scripts/progress.ts` is the only module that touches LocalStorage (key `ek:progress:v1`). Every read goes through `sanitize()`, which drops invalid entries, de-duplicates and clamps numbers. If storage is unavailable, progress is kept in memory. Other tabs stay in sync through the `storage` event.
  - A **lesson** counts as completed when every word in its category is marked as learned.
  - The **streak** is the number of consecutive days with any activity (viewing cards, learning words or finishing a quiz). It ends today, or yesterday if you haven't studied yet today.
- **Pronunciation audio.** Each speaker button carries `data-audio` (the MP3) and `data-speak` (the text). `say()` in `src/scripts/speech.ts` plays the recording. If the file is missing or can't play, it falls back to `speechSynthesis` with an en-US voice, and shows a message if neither works.
- **Speaking practice.** `speaking.ts` uses the browser's `SpeechRecognition` (en-US, up to 5 alternatives), and `pronunciation.ts` grades the result. Grading normalises numbers (“4” → four, “6:00” → six o'clock), contractions and singular/plural, and accepts common recogniser homophones (two/to, eight/ate, red/read…). Single words are graded by exact match, otherwise by Levenshtein similarity (≥ 60% counts as “almost”). Sentences are aligned word by word with the longest-common-subsequence method (≥ 90% is perfect, ≥ 60% is almost). Only correct attempts count toward the streak and the dashboard's “spoken right” figure.
  - **Privacy:** the site never records or stores audio. On-device recognition (`processLocally`) is used when the browser reports it as available. Otherwise Chrome and Safari may send the audio to Google's or Apple's recognition service, so the panel stays locked until a parent accepts a one-time notice (`ek:mic-consent` in LocalStorage). `public/_headers` allows the microphone only for this site (`microphone=(self)`).
- **Spaced repetition.** `ProgressState.srs` maps each word id to `{ box, due, reps, lapses }`. `progress.ts` exposes `getDueIds`, `getSrsStats`, `srsAnswer` (right → next box, wrong → box 1 due tomorrow) and `srsLapse` (a quiz mistake makes the word due today). Words learned before this feature are added on first use, due today. Everything stays in LocalStorage, and no files are added per learner.
- **Ready for D1/R2 later.** To sync progress to an account, replace the bodies of `loadProgress` and `saveProgress` with calls to an API route in a Worker script (`main` in `wrangler.toml`) backed by D1. Commented binding stubs are already in `wrangler.toml`. Images could move to R2 by changing the `image` paths in the data.

## 5. How to add vocabulary

1. Open `src/data/vocabulary/<category>.json` and add an item:

   ```json
   {
     "id": "zebra-013",
     "english": "Zebra",
     "vietnamese": "Con ngựa vằn",
     "phonetic": "/ˈziːbrə/",
     "example": "The zebra has black and white stripes.",
     "exampleTranslation": "Con ngựa vằn có sọc đen và trắng.",
     "image": "/images/vocabulary/animals/zebra.svg",
     "category": "animals",
     "art": { "type": "emoji", "value": "🦓" }
   }
   ```

   - `id` must be unique and must **never change** once published, because learners' progress is stored by id. The convention is `<word-slug>-<3-digit number>`.
   - `art` controls the generated picture: `emoji` (one emoji, or up to 4 side by side), `swatch` (a hex colour, for colour words), `number` (the numeral, plus dots up to 10), `shape` (`circle`, `square`, `triangle`, `rectangle`, `oval`, `diamond`, `pentagon`, `hexagon`, `line`, `dot`, `arrow`, `cross`, `cube`, `crescent`, `semicircle`, `shapes`) or `calendar` (a calendar page with a Vietnamese label such as "Thứ Hai", which avoids giving away the English answer). If you'd rather use your own artwork, leave `art` out and put a licensed SVG/PNG at the `image` path. The generator never overwrites an existing file for an item without `art`; it only draws a placeholder (the category icon) when the file is missing.
2. Run `npm run images` to create the illustration.
3. Run `cd tools/tts && npm run generate` to record the word and its example sentence. Only new or changed text is generated.
4. Run `npm run validate`, which reports duplicates, missing fields and missing images, and warns about missing audio.
5. The word now shows up in the lesson, the quiz and the dashboard automatically.

## 6. How to add a category

1. Add an entry to `src/data/categories.json`:

   ```json
   { "slug": "musical-instruments", "order": 37, "icon": "🎻", "accent": "#C026D3", "tint": "#FAE8FF", "level": "elementary",
     "name": { "en": "Instruments", "vi": "Nhạc cụ" },
     "description": { "en": "Things that make music.", "vi": "Những thứ tạo ra âm nhạc." } }
   ```

   `level` is `beginner`, `elementary` or `intermediate`.
2. Create `src/data/vocabulary/musical-instruments.json` with at least 10 words. It is picked up automatically through `import.meta.glob`, so no code changes are needed.
3. Run `npm run images`, then `cd tools/tts && npm run generate`, then `npm run validate && npm run check`.

The new page `/vocabulary/musical-instruments` is generated automatically, and the category appears on the vocabulary page, the dashboard and the quiz. The homepage shows the first 10 topics.

## 6a. How to add a grammar lesson

1. Add a lesson object to `grammarLessons` in `src/data/grammar.ts`. The `GrammarLesson` type in `src/types/index.ts` documents every field.
   - Wrap words in `**…**` to highlight them in `explain`, `tip`, table cells and examples.
   - In a `choose` exercise, `___` marks the gap and `answer` must be one of `options`.
   - In a `picture` exercise, the **first** picture is the correct one; the order is shuffled at runtime.
   - A picture is either a vocabulary image path, such as `V('animals', 'cat')`, or a scene. The scene helpers are `count('🍎', 3)`, `place('🐱', 'in', '📦')`, `near('🎒')`, `far('⛰️', 3)`, `can('🐟', true)`, `emoji('😊')` and `{ kind: 'pair', a: '👧', b: '🐱' }`.
2. Run `npm run images` to render the scene SVGs to `public/images/grammar/`.
3. Run `cd tools/tts && npm run generate` to record the new sentences to `public/audio/sentences/`.
4. Run `npm run validate && npm run check`. The validator checks gaps, answers, pictures and audio.

The page `/grammar/<slug>` is generated automatically. A lesson counts as **completed** at 70% or higher. A skipped speaking exercise is not counted, so children without a microphone are never penalised. The best score is stored in LocalStorage (`grammar` in `ek:progress:v1`) and shown on the lesson cards and the dashboard.

## 6a-2. Alphabet and IPA data

`src/data/phonics.ts` holds the alphabet (letter, letter-name IPA, the text the TTS reads such as `"Bee."`, and an example word) and the IPA chart (symbol, example word, the letters to highlight, and a Vietnamese/English tip). Example words must exist in the vocabulary. At build time, the pages check that each word exists, that its IPA contains the symbol, and that the highlighted letters are in the word. Letter-name recordings are saved to `public/audio/alphabet/<letter>.mp3` by `tools/tts`.

## 6b. Pronunciation audio

The recordings cover every word and example sentence, plus every grammar sentence. They are made offline with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0, so the audio can be published freely) through `kokoro-js`. Nothing is called at runtime, and the MP3s (about 20 MB in total, 48 kbps mono) are committed to the repo. Generating all of them takes about 25 minutes on an Apple-silicon Mac, and later runs only record new or changed text.

```bash
cd tools/tts
npm install            # ~400 MB of tooling, used only on your machine
npm run samples        # compare voices in tools/tts/samples/*.mp3
npm run generate       # new or changed words only (tracked in public/audio/manifest.json)
VOICE=af_bella npm run generate -- --force   # re-record everything with another voice
```

- The default voice is `af_heart`, a warm US-English female voice. Its recordings live in `public/audio/…`.
- Extra voices offered in the voice settings (`src/data/voices.ts`) live in `public/audio/v/<voice>/…` with the same file names. To record one, run `VOICE=af_bella npm run generate` (or `am_michael`). Playback falls back from the chosen voice to the default voice, then to the device voice, so a voice that is only partly recorded still works.
- To offer another voice, add it to `src/data/voices.ts`, record it, and check the size first: each voice is about 2,100 files and 22 MB, which uses about 10% of Cloudflare Free’s 20,000-file limit (`npm run build` checks this).
- Other Kokoro voices to try: `af_nicole`, `af_sarah`, `am_fenrir` (`npm run samples`).
- Words and sentences are spoken at 0.8× speed for children, with silence trimmed and loudness normalised.
- The first run downloads the model (~90 MB, q8) from Hugging Face. `ffmpeg` is required (`brew install ffmpeg`).

## 7. Deploy to Cloudflare (Workers static assets)

The site is fully static, so no adapter is needed. `wrangler.toml` uploads `./dist` as **Workers static assets**, which is the flow Cloudflare's dashboard uses for new projects. It also serves `dist/404.html` for unknown URLs and honours `public/_headers`.

| Setting | Value |
| --- | --- |
| Project / Worker name | `english` (must match `name` in `wrangler.toml`) |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler versions upload` (or the default) |
| Build variable | `NODE_VERSION` = `24` (`.node-version` / `.nvmrc` also say 24) |
| Optional build variable | `SITE_URL` = `https://your-domain.com` (used for canonical, OG and sitemap URLs) |

### Option A: Git integration (recommended)

1. Push the project to GitHub (already done for `mrrestoredev-cpu/english`).
2. In the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository** and pick the repository.
   - If the repository isn't listed, open https://github.com/settings/installations, then **Cloudflare Workers and Pages → Configure → Repository access**, and add the repository.
3. Enter the settings from the table above. Add `NODE_VERSION` under **Advanced settings → Build variables**. Then click **Deploy**.
4. Every push to `main` deploys to production. With preview builds enabled, other branches get preview URLs.

### Option B: Wrangler CLI from your machine

```bash
npm run build
npx wrangler login
npx wrangler deploy
```

The site is then live at `https://english.<your-subdomain>.workers.dev`.

### Custom domain

1. Open **Workers & Pages → english → Settings → Domains & Routes → Add → Custom domain**.
2. Enter `englishkids.example.com` (or the apex domain). The domain must use Cloudflare DNS; the DNS record and SSL certificate are created automatically.
3. Set `SITE_URL` to the new domain, update the `Sitemap:` line in `public/robots.txt`, and redeploy.

`public/_headers` sets a strict Content-Security-Policy, `X-Frame-Options` and a `Permissions-Policy`, plus long-lived caching for hashed assets.

> **Prefer classic Cloudflare Pages?** Replace the `[assets]` block in `wrangler.toml` with `pages_build_output_dir = "./dist"`, then create the project under **Create → Pages** with build command `npm run build` and output directory `dist`.

## 8. Testing checklist

These checks were run against the MVP:

- `npm run build`: all 16 pages build with no errors
- `npm run check`: 0 errors, 0 warnings
- `npm run validate`: 1000 words, 36 categories, every image and recording present
- Link check: all internal `href` and `src` references in `dist/` resolve
- In the browser: flashcard flip, next/previous, keyboard shortcuts, mark learned, lesson completion, the speech call, language switch and its persistence, a full quiz round (all 4 question types, scoring, results, retry, saved history), dashboard stats, speaking practice (with a mock recogniser covering correct, almost, wrong, no speech and blocked microphone, plus sentence scoring), corrupted LocalStorage recovery, the mobile menu, and a 375 px layout with no horizontal scroll

## 9. Known limitations

- **Illustrations are emoji-based SVGs.** They need no network, but each operating system draws emoji in its own style, and very old systems may lack some newer emoji (🪥 🪑). You can swap in hand-drawn art later through the `image` field.
- **Speaking practice depends on the browser.** It works in Chrome, Edge and Safari, but not in Firefox (the panel explains this). Recognition is tuned for adult speech, so young children's voices are sometimes misheard, and grading is deliberately lenient. It checks whether the words were recognised, not accent details such as stress or individual sounds.
- **Recordings are AI-generated.** Kokoro sounds natural, but it isn't a native-speaker recording, and a rare word may come out with an odd stress. Listen to new words before publishing them. The browser voice is used only when a recording is missing.
- **Progress is per browser and per device.** It isn't synced and is lost if site data is cleared. The dashboard has a reset button.
- **The quiz always has 10 questions,** drawn randomly from the chosen topic, and there is no spaced repetition yet.
- **No audio recordings or speech recognition,** so children's pronunciation isn't assessed.

## 10. Suggested next steps

1. **Optional parent accounts.** Cloudflare D1 plus Pages Functions for cross-device sync and several child profiles per parent, with no child PII.
2. **Spaced repetition.** Schedule reviews from quiz mistakes, with a "words to review today" list.
3. **Native-speaker recordings** for key words (same `/audio/...` paths, optionally served from R2).
4. **Hand-drawn illustration set** in one consistent style to replace the emoji.
5. **More content.** Phrases and sentences, phonics, and topics such as clothes, weather, transport and feelings.
6. **More games.** Matching pairs, spelling with letter tiles, listen-and-type.
7. **PWA and offline mode** with a service worker, so the app can be installed on tablets.
8. **Automated tests.** Vitest for `progress.ts` and `quiz.ts` (both are written to be testable), and Playwright for end-to-end flows.
9. **Privacy-friendly analytics,** for example Cloudflare Web Analytics, only after a parent-facing privacy notice is in place.

---

© English Kids. A non-profit educational project. No ads and no tracking.
