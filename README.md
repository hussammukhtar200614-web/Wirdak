# وردك (Wardak): installable offline hifz planner (v26)

Wardak (وردك, "your daily portion"), formerly *Hifz planner*. Your existing data carries over: marks, history and downloaded audio use the same storage keys as before.

Upload this folder to any HTTPS static host (GitHub Pages, Netlify or Cloudflare Pages), open it on your phone, then choose **Add to Home Screen**. After the first visit everything runs in the browser, with no servers, accounts or API calls: the app, all 604 mushaf pages, fonts, similar-verse lookup and your data. The only network use is optional. **Listen** streams an ayah from everyayah.com when you haven't added audio for it (inside claude.ai it opens the site instead), and "Save audio for offline" downloads the built-in recitation if you host it.

## Structure
```
index.html             whole app (HTML, CSS, JS in one file)
sw.js                  service worker: shell cache-first (bump VERSION each release → "Update" banner)
manifest.webmanifest   install metadata, standalone, theme #1f5d4c
mushaf.json            15-line Madinah pages, line by line (quran-text by quran.ws, KFGQPC Hafs v3.0, CC BY 4.0)
hafs.ttf               KFGQPC Uthmanic Hafs font (© King Fahd Complex, unmodified)
assets/fonts/          Amiri Quran, Amiri, Noto Naskh Arabic, EB Garamond, Inter (SIL OFL), all local
assets/icons/          192, 512, maskable and Apple touch icons
audio/                 (not included) 001–114.mp3 + index.json from tools/build_audio.py
tools/                 build_audio.py, build_pwa.py, rub-al-hizb.json
```

## Features
- **Typography:** the KFGQPC Uthmanic Hafs font keeps the printed 15-line page layout, waqf signs and ۝ ayah-end markers with Arabic-Indic numbers. The script setting offers Uthmani, Simplified (Quranic annotation signs removed, Amiri Quran) and No diacritics (for self-testing).
- **Arabic and English UI:** full RTL mirroring through `dir="rtl"`. The bottom navigation, cards, progress bars and confidence edges flip; mushaf pages swipe in reading direction.
- **Daily session:** three cards. **New hifz**, **Recent review (sabqi)** (recent pages plus newly memorized surahs) and **Older revision (manzil)**, grouped as Hardcore, Needs revision and Revised.
- **Confidence tags:** mark any part **Solid**, **Shaky** or **Needs review**, from the bar at the end of a recitation or from a part's panel. Needs review moves the part into the hardcore queue, Shaky into the needs-revision queue, and Solid into the spaced revised queue.
- **Pace:** Normal, **Light day** (half the revision and half the new pages) or **Catch up** (+15% per missed day, up to 3 days). Missed days never pile up: the plan carries on from where you stopped.
- **Boundaries:** part cards show mushaf pages, Rub' al-Hizb (۞ H30·2), or both.
- **Similar verses:** fully local lookup that highlights whole words only, so letters stay connected. Context of ±1–2 ayat, an "only surahs I've memorized" filter, and a watchlist (Review → Watchlist) with both ayat side by side.
- **Themes:** Light (parchment), **Sepia** (warm paper) and Night. The ☀/◑/☾ button cycles through them; Me → Look has them too.
- **Mushaf page turns:** drag or flick pages (right-to-left), use the ‹ › buttons, or the arrow keys. Only the open page and its neighbours are drawn.
- **Navigation:** the ⌕ quick jump finds a surah by number or name (Arabic or English, with or without diacritics, hamza or alef forms), "juz 5" / "جزء ٥", or a page number. **Focus mode** (◎ in the reader) hides everything except the page and controls. JSON export and import are under Me → Backup.

## Data notes and fallbacks
- **Positions:** `page + line/15` on the 15-line Madinah page.
- **Rub' al-Hizb starts:** 240 entries `[surah, ayah, position]` from `quran-meta` (Hafs). Positions come from the first line each ayah appears on in `mushaf.json`.
- **Part keys:** confidence is stored per part as `surah:round(start×100)`, so tags survive app updates. If you change the chunk rule, parts that start at a new place begin untagged.
- **Imlaei:** the bundled dataset is Uthmani only. "Simplified" is a normalized display, not a true Imlaei spelling edition.
- **Search and similar-verse matching** ignore diacritics, Quranic signs, tatweel, and the أ/إ/آ/ٱ→ا, ى→ي, ة→ه variants. The full vocalized text is always what's displayed.
- **Saving:** outside claude.ai, data saves to this browser's localStorage. Use Backup to move it to another device.

## What's new in v26
- **Startup fix:** saved data with confidence tags or a pace no longer crashes on load (`clean()` used `isDate` before declaring it). A fresh install now starts with every setting filled in.
- **Encoding:** `<meta http-equiv="Content-Type" content="text/html; charset=utf-8">` is the first tag in `<head>`. The service worker adds `; charset=utf-8` to every HTML, JS, CSS, JSON and manifest response, so a host that sends no charset can't garble the Arabic. All files are UTF-8 without a BOM.
- **Missing files:** only `index.html` and the manifest are required to install. If `mushaf.json` or `hafs.ttf` is missing or slow, the app still installs and says so: a banner with "Try again" on the Mushaf tab, a slow-loading note in the reader, and a note when the Quran font falls back to Amiri Quran.
- **Typography:** Quranic text, surah names, page heads, frames, badges and previews all use `"KFGQPC Hafs","Amiri Quran",serif` with ligatures and contextual forms on.
- **Quick setup:** with nothing marked, Today shows three steps: where you are memorizing (and the direction), which juz you know (tap for Revised or Newly memorized), then "Generate my daily plan". It can be rerun from Me.
- **Mushaf tab:** By Juz | By Surah | Bookmarks & weak ayat. Juz are collapsed except your current one, and each shows a summary and a progress bar. Search and filters open the juz that match.
- **Audio:** one mini player above the nav bar with previous/next ayah, play/pause, speed (0.75×, 1×, 1.25×) and repeat (×1, ×3, ×5, ∞). It keeps playing when the reader closes. A failed or stalled (12 s) stream offers Try again, another reciter, or the ayah on everyayah.com. iOS is unlocked with a silent clip played during the tap, and streaming is no longer blocked inside claude.ai.
- **Self-test:** "Test me" in the mushaf hides the page from the current ayah. "Word by word" reveals one word per tap, beside the existing blur and first-word hint. Pages can be bookmarked (☆).
- New saved fields: `settings.speed`, `settings.reveal`, `settings.onboarded`, `bookmarks`. No existing localStorage, IndexedDB or cache key changed.

## Performance notes (v25)
- **Startup:** the shell and Today's session render first. `mushaf.json` is read when the phone is idle, then the search index (normalized words for every ayah) is built in small idle slices and reused by similar verses, twins and diffs.
- **Re-renders** patch the existing DOM (a small diff in `index.html`), so ticking a surah, tagging confidence or playing audio never resets scroll, focus or open panels.
- **Reader:** about 3 pages are drawn at a time, `content-visibility`/`contain` keep the others cheap, and each page's line fit is measured once after the Hafs font loads (it is preloaded with `font-display:block`, so lines don't jump).
- **Caches on this device:** IndexedDB `ward-cache` holds the similar-twin results. IndexedDB `hifz-audio` and the Cache Storage `hifz-audio` hold audio.
- **Audio fallback:** imported files, then the built-in recitation, then streaming. The worker answers `{}` for a missing `audio/index.json`, so nothing 404s in the page.
- `tools/build_pwa.py` builds from a `hifz-planner.html` source that isn't in this folder. These changes were made in `index.html` directly.
