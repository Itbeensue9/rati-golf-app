# Stripey Society

Stripey Society is Coach Rati's golf coaching app: a video course library (led by **Bomb Your Driver**) plus a Q&A community where members ask questions, post swing videos, and get answers from Coach Rati and each other.

This is the **clickable prototype**. It runs on sample data and nothing is saved yet.

## What's in it

| Screen | What it does |
| --- | --- |
| Home | Flagship course with progress, browse by problem, popular courses, hot questions |
| Library | Search and filter every course by category |
| Course | Lesson list, free previews, locked lessons for members |
| Lesson | Video player spot, key points, next lesson, "ask about this lesson", related questions |
| Community | Ask a question, filter Newest / Top / Unanswered / Coach answered |
| Question | Answers with upvotes, gold "Coach" badge, answers can link a library lesson |
| Ask | Title, details, category, optional swing video |
| Profile | Handicap, typical miss, membership, Coach mode + Coach inbox |
| Paywall | Monthly / yearly membership (demo, no real payment) |

## Try it on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. On a computer with Node.js installed: `npm install` then `npx expo start`.
3. Scan the QR code with your phone camera (iPhone) or the Expo Go app (Android).

## How the code is organized

- `src/app/` – one file per screen (Expo Router: the file path is the screen's address)
- `src/components/ui.tsx` – shared pieces: buttons, cards, badges
- `src/data/sample.ts` – the sample courses, lessons, posts and answers
- `src/state/AppStore.tsx` – app memory: votes, answers, membership, coach mode
- `src/theme/` – colors and spacing

## Next steps

1. **Supabase**: accounts and sign in, then store posts, answers and votes for real.
2. **Mux**: upload your lessons and play them in the lesson screen.
3. **RevenueCat**: real monthly / yearly subscriptions through Apple and Google.
4. Push notifications when Coach Rati answers your question.
5. App Store and Google Play release with EAS Build.

## Web preview

`npx expo export --platform web && node scripts/build-preview.mjs` packs the app into one `preview.html` file that opens in any browser.
