# Techucebreaker

Kahoot-style live icebreaker quizzes for calls. An admin logs in, writes multiple-choice questions, and launches a live session. Players join via QR code or short code, answer on their phones, and see a final leaderboard.

- **Frontend**: Vite + React + TypeScript + Tailwind, deployed on Netlify
- **Backend**: Firebase (Auth + Firestore) — no custom server
- **Realtime**: Firestore `onSnapshot` listeners drive every live screen

## 1. One-time setup

### Firebase

The app expects an admin user to already exist in Firebase Auth. The UID of
that user goes into `VITE_ADMIN_UIDS` (comma-separated if you have several).

In the Firebase Console:

1. **Authentication → Sign-in method**: enable **Email/Password** and **Anonymous**.
2. **Authentication → Users**: confirm your admin account exists (or create it).
3. **Firestore Database**: create the default database in your preferred region.
4. Deploy the security rules + indexes from this repo:
   ```bash
   npx firebase-tools login
   npx firebase-tools use <your-project-id>
   npx firebase-tools deploy --only firestore:rules,firestore:indexes
   ```

### Environment variables

Copy the example and fill in values locally:

```bash
cp .env.example .env
```

`.env` is git-ignored. `.env.example` only lists variable names — never
commit real values. In production, set the same `VITE_*` keys as Netlify
environment variables (see §3).

## 2. Local development

```bash
npm install
npm run dev
```

Open http://localhost:5173.

- **/login** — `jon@jondoesflow.com` / `1DaltonBucks!`
- **/admin** — create quizzes, click **Start session** to launch
- **/host/:id** — QR + live game controls (admin only)
- **/join** — players enter the 6-char code (or open the QR link)
- **/play/:id** — player game view

### Smoke test

1. Log in, create a quiz, add 2-3 questions with a correct option on each.
2. Click **Start session**. A QR + 6-char code appears.
3. On your phone, scan the QR or go to the `/join` URL, pick a name, join.
4. Host clicks **Start game**, watch the question appear on your phone.
5. Answer, then click **Reveal answer** on host → **Next question** → repeat.
6. After the final question, click **Show final leaderboard**.

## 3. Deploying to Netlify

1. Push this repo to GitHub (already configured for branch
   `claude/admin-icebreaker-setup-Skrt9`).
2. In Netlify → **Add new site → Import from Git** → pick the repo.
3. Build command / publish directory are read from `netlify.toml`
   (`npm run build` → `dist`).
4. In **Site settings → Environment variables**, add every `VITE_*` variable
   from `.env.example` with your project's values.
5. Deploy. The first deploy gives you a `*.netlify.app` URL — that is your
   production join URL (the QR code on `/host` uses `window.location.origin`,
   so QR codes Just Work on any domain).

### Authorized domains

In **Firebase Console → Authentication → Settings → Authorized domains**,
add your Netlify domain (e.g. `techucebreaker.netlify.app`) so Firebase Auth
sign-in flows are allowed there.

## 4. Data model

```
quizzes/{quizId}              // private to ownerUid
sessions/{sessionId}          // live game instance; readable by any player
  players/{uid}               // name, score (mirror of summed answer points)
  answers/{questionId_uid}    // uid, questionId, optionIndex, points
```

Scoring (client-computed, rules-capped ≤ 1000):

```
points = correct ? round(1000 * (1 - 0.5 * elapsedSec / timeLimitSec)) : 0
```

## 5. Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server on :5173 |
| `npm run build` | Typecheck + production build to `dist/` |
| `npm run preview` | Serve the `dist/` build locally |
| `npm run typecheck` | TypeScript only, no emit |

## 6. Non-goals (what this intentionally does **not** do)

- Multi-admin UI — the admin allowlist is env-configured.
- Question types beyond multiple choice.
- Server-authoritative scoring (rules cap is the only enforcement).
- Persistent per-user history/analytics.
