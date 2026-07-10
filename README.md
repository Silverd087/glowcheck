# glowcheck

Scan your face, get a skincare routine that fits it, watch the glow-up arc happen week by week. MVP with a staged (mock/rules) analysis layer — the capture flow and UX are real; the vision backend gets swapped in later.

## Run it

```
npm install
npm start
```

Scan the QR code with the Expo Go app on your phone (front camera required, so use a real device, not an emulator).

## How it works

- `app/` — Expo Router screens: onboarding (age gate + consent) → `scan` (front camera, oval guide) → `analyzing` (staged animation) → `result` (skin era + trend metrics + streak) → `routine` (AM/PM products).
- `lib/analysis.ts` — the staged analysis engine. Deterministic per-scan metrics that improve across scans, era selection, trend computation, and routine building. This is the file that gets replaced by a real vision API later — the interfaces (`ScanResult`, `buildRoutine`) are the contract.
- `lib/store.tsx` — on-device state (AsyncStorage): onboarding flag and scan history. Metrics only — photos are captured for the scan moment and never persisted or uploaded.
- `data/products.ts` — seed product catalog mapped to concerns and routine steps.

## Product guardrails (do not regress)

- All analysis copy is cosmetic, never diagnostic — "visible redness," never condition names. Disclaimers stay on result/routine/home screens.
- The glow score (0–100) scores the skin's current state and is always presented as progress ("up 6 since last scan"), never as a rating of the person or a comparison to others. No "skin age," no leaderboards.
- Photos never leave the device. The scan photo lives in the app's private cache for the session (shown on the result card) and is replaced on the next scan. If any of this ever changes, consent and privacy policy change first.
- Age gate is 16+.

## Dev notes

- Long-press the "glowcheck" logo on the home screen (2s) to reset all local state.
- Re-scan cadence is 7 days in copy, but scanning is never hard-blocked (useful for testing).
