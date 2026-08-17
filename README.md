# Placra

**P**layer **A**ctivity **R**ating — internt verktyg för tränare/admins att betygsätta spelare, hantera aktiviteter och automatiskt föreslå rättvisa kallelser baserat på nivå och tidigare kallelser.

## Stack

- Vue 3 (Vite)
- Supabase (Postgres + Auth + RLS)
- GitHub Actions för CI/CD

## Kärnkoncept

- **Spelare** rangordnas i en dold skala (A/B/C) baserat på snittet av admins betyg.
- **Aktiviteter** har en svårighetsgrad (A = svår, B = lätt).
- **Behörighet:** A-spelare → A-matcher, C-spelare → B-matcher, B-spelare → båda.
- **Rättvisa:** kallelsealgoritmen jämnar ut totalt antal kallelser per spelare över tid.
- **Åtkomst:** endast inloggade admins (RLS-skyddat i Supabase). Spelare har ingen åtkomst.

Se projektplanen i konversationshistorik/wiki för fullständig spec av betygssystem, kallelsealgoritm och datamodell.

## Utveckling

```bash
npm install
cp .env.example .env   # fyll i VITE_SUPABASE_URL och VITE_SUPABASE_ANON_KEY
npm run dev
```

### Scripts

- `npm run dev` – starta dev-server
- `npm run build` – produktionsbygge
- `npm run test` – kör tester (Vitest)
- `npm run lint` – kör ESLint

## Struktur

```
src/
  views/         Login, Spelare, Aktiviteter, Kallelse
  composables/   usePlayers, useRatings, useActivities, useCallups
  lib/
    supabaseClient.js
    callupEngine.js   -- ren, testad funktion för kallelseförslag
  router/
```

## Säkerhet

Innehållet är känsligt (spelarbetyg). All data är låst bakom Supabase RLS-policys som kräver att `auth.uid()` finns i `admins`-tabellen. Ingen självregistrering — admins bjuds in manuellt. Service-role-nyckeln får aldrig committas eller användas i frontend.
