# Placra — projektstatus

Läs denna fil först i en ny session/agent för att bli à jour. Skriven för att en ny Claude-agent (eller människa) ska kunna fortsätta bygget utan att behöva fråga om allt igen.

## Vad är Placra?

**P**layer **A**ctivity **R**ating — internt verktyg för tränare/admins att betygsätta spelare, hantera aktiviteter och automatiskt föreslå rättvisa kallelser baserat på nivå och tidigare kallelser.

Repo: https://github.com/jezperp/placra (public, personligt konto `jezperp`)
Lokal path: `~/Repos/placra`

Fullständig spec (betygssystem, behörighetsregler, kallelsealgoritm, datamodell, RLS-krav) finns nedan i "Fullständig projektplan". Läs den innan du ändrar kärnlogik i `src/lib/callupEngine.js` — reglerna där är medvetna produktbeslut, inte gissningar.

## Stack

- Vue 3 (Vite), `<script setup>`
- Supabase (Postgres + Auth + RLS) — **ännu inte kopplat på, se DUMMY_MODE nedan**
- Vue Router, Pinia (installerat, inte använt ännu — composables räcker hittills)
- Vitest för tester
- ESLint (flat config, `eslint-plugin-vue`)
- GitHub Actions CI (lint → test → build) i `.github/workflows/ci.yml`

## Status just nu: DUMMY_MODE

Appen kör just nu mot **hårdkodad dummy-data**, inte Supabase, för att kunna testa UI/UX och kallelsealgoritmen visuellt innan backend kopplas på. Detta var ett medvetet mellansteg (se "Beslutshistorik" nedan).

**Vad DUMMY_MODE betyder konkret:**

1. `src/router/index.js` har en konstant `DUMMY_MODE = true` högst upp som stänger av auth-guarden helt. Alla routes är öppna utan inloggning.
2. `src/composables/usePlayers.js`, `useActivities.js`, `useCallups.js` importerar från `src/dummyData.js` istället för att anropa Supabase. De har **samma funktionssignaturer och return-shape** som de kommer ha mot Supabase, så bytet ska vara enkelt.
3. `src/dummyData.js` innehåller 25 genererade spelare (deterministiskt genererade, inte `Math.random()`, så de är reproducerbara) och 4 aktiviteter. Spelarna har blandade nivåer (A/B/C), några stjärnmarkerade, några målvakter, varierad `totalCallups`/`lastCalledAt`.
4. `src/lib/supabaseClient.js` faller tillbaka på placeholder-URL/nyckel om `.env` saknas, så appen inte kraschar vid import när Supabase inte är konfigurerat. **Detta var en bugg vi fixade** — `LoginView.vue` importeras statiskt av routern och drar därmed in `supabaseClient.js` vid appstart oavsett DUMMY_MODE, vilket kraschade med "supabaseUrl is required" innan fallbacken lades till.
5. `addPlayer`/`removePlayer`/`addActivity`/`removeActivity` i composables sätter bara ett felmeddelande ("Dummy-läge: ... inte möjligt än") — CRUD för att skriva ny data är inte implementerat i dummy-läge, bara läsning + kallelseflödet.

**Vad som INTE är klart att testa i dummy-läge:** riktig inloggning (Login-vyn finns men är opåkopplad från flödet), att lägga till/redigera/ta bort spelare eller aktiviteter, betygssättning från UI (ratings visas read-only, kan inte sättas).

### Så river du ut DUMMY_MODE när Supabase är redo

1. Skapa Supabase-projekt, kör upp datamodell + RLS (se §5–§6 i projektplanen nedan).
2. Fyll i `.env` (kopiera `.env.example`) med riktiga `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`.
3. Sätt `DUMMY_MODE = false` i `src/router/index.js` (eller ta bort flaggan och guard-logiken helt).
4. I `usePlayers.js`, `useActivities.js`, `useCallups.js`: ta bort importen av `dummyData.js` och återinför Supabase-anropen (de gamla implementationerna med `supabase.from(...)` fanns i commit `931a0f8` — `git show 931a0f8:src/composables/usePlayers.js` etc. för att se exakt hur de såg ut innan dummy-bytet).
5. Ta bort `src/dummyData.js`.
6. Ta bort placeholder-fallbacken i `supabaseClient.js` om du vill att appen ska krascha tydligt vid saknad `.env` istället för att tyst falla tillbaka (rekommenderat för produktion).
7. Implementera de CRUD-funktioner som just nu bara sätter felmeddelanden.

## Vad som finns i koden nu

```
src/
  views/
    LoginView.vue       -- Supabase Auth-inloggning (kod klar, otestad i dummy-läge)
    PlayersView.vue      -- tabell: namn, nivå, snitt+antal betyg (expanderbart), ★, (MV)
    ActivitiesView.vue   -- tabell: namn, svårighet, datum, tid, plats
    CallupView.vue        -- välj aktivitet → generera förslag → visa MV+utespelare → bekräfta
  composables/
    usePlayers.js
    useRatings.js         -- OBS: fortfarande Supabase-kopplad, inte omskriven till dummy (ingen vy använder den ännu)
    useActivities.js
    useCallups.js
  lib/
    supabaseClient.js
    callupEngine.js       -- ren funktion, testad, INTE i dummy-läge (körs på riktigt mot dummy-spelarna)
    callupEngine.test.js  -- 8 tester, alla gröna
  dummyData.js            -- TILLFÄLLIG, ska rivas ut (se ovan)
  router/index.js         -- DUMMY_MODE-flagga här
```

**Viktigt:** `useRatings.js` är INTE omskriven till dummy-läge eftersom ingen vy anropar den ännu (betygssättning i UI är inte byggt). Om du bygger ut betygssättning i dummy-läge, tänk på att den composable fortfarande försöker prata med Supabase.

## Kör lokalt

```bash
cd ~/Repos/placra
npm install
npm run dev      # http://localhost:5173, ingen .env behövs i DUMMY_MODE
npm run lint
npm run test      # vitest, 8 tester ska passera
npm run build
```

## Beslutshistorik / varför saker ser ut som de gör

- **Public repo, inte privat.** Användaren valde public trots känsligt innehåll (spelarbetyg) — det är okej eftersom åtkomst till *data* skyddas av Supabase RLS + auth, inte av att koden är hemlig. Repot innehåller ingen känslig data, bara struktur.
- **DUMMY_MODE lades till efter första scaffolding-committen** för att kunna verifiera UI och kallelsealgoritmen innan Supabase-setup (som kräver fler beslut: projektnamn, region, RLS-policys). Se commit-historik för när DUMMY_MODE introducerades relativt `931a0f8`.
- **`callupEngine.js` hade en bugg som hittades av testerna**: ursprunglig `isEligible`-logik var `level === 'B' || level === difficulty`, vilket gjorde att C-spelare aldrig blev behöriga till B-matcher (eftersom C ≠ B). Rätt regel enligt §3 i planen: C-spelare ska kunna spela B-matcher. Fixat till explicit `if/else` per nivå — rör inte denna logik utan att läsa §3 i planen nedan igen.
- **ESLint stylistic-regler (`max-attributes-per-line`, `singleline-html-element-content-newline`, `html-self-closing`) är avstängda** i `eslint.config.js` — de är för petiga om radbrytningar för ett litet projekt i tidigt skede, gav bara brus utan att fånga faktiska buggar.
- **Inget deploy-steg i CI ännu** — väntar på att användaren väljer hosting (Vercel/Netlify/Pages).
- **Global instruktion att alltid fråga om OK innan commit/push** — gäller för alla framtida ändringar i detta repo, inte bara scaffoldingen. Fråga alltid innan `git commit` eller `git push`, oavsett hur trivial ändringen känns.

## Nästa steg (i rekommenderad ordning)

1. Fortsätt testa/iterera på UI i dummy-läge tills det känns rätt (fråga användaren om mer ska byggas ut här, t.ex. betygssättning-UI, CRUD för spelare/aktiviteter).
2. Bestämma exakt fördelningslogik i kallelsealgoritmen — detta var en **öppen punkt i originalplanen** som aldrig stängdes, nuvarande implementation är ett förslag (lägst totalt antal kallelser → stjärna → äldst senast kallad).
3. Skapa Supabase-projekt, tabeller (§5), RLS-policys (§6).
4. Riva ut DUMMY_MODE enligt instruktionerna ovan.
5. Implementera betygssättning i UI (composable `useRatings.js` finns redan, redo att kopplas mot en vy).
6. Bestämma hosting och lägga till deploy-steg i `.github/workflows/ci.yml`.
7. Polish: historik, filter, UX (§9 steg 7 i planen).

---

## Fullständig projektplan (ursprunglig spec från användaren)

### 1. Kärnkoncept

- **Spelare** rangordnas i en dold skala. Betyg sätts av flera admins och snittas fram. Ingen "bra/dålig"-terminologi exponeras.
- **Aktiviteter** har en svårighetsgrad (A = svår, B = lätt). Verktyget räknar ut vilka spelare som *bör* kallas.
- **Rättvisa:** systemet jämnar ut totalt antal kallelser per spelare över tid.
- **Åtkomst:** endast inloggade admins. Spelare har ingen åtkomst. Innehållet är känsligt.

### 2. Betygssystem

**Skala:** Admins sätter A / B / C per spelare. Numeriskt vid uträkning: A=3, B=2, C=1.

**Snitt & transparens:**
- Spelarens nivå = medelvärdet av alla admins betyg.
- Visa alltid hur många som betygsatt (t.ex. "Snitt 2.4 · 5 betyg") och vilka admins som satt betyg (utfällbart).

**Fasta brytpunkter:** ≥2.5 → A, 1.5–2.49 → B, <1.5 → C.

**Stjärna (bärande spelare):** Separat markering, oberoende av betyg. Betyder "leder/peppar/bär andra". Påverkar INTE behörighet — informativ + tiebreaker. En C-spelare kan vara stjärna utan att bli A-behörig.

### 3. Behörighet till matcher

| Nivå | A-match (svår) | B-match (lätt) |
|------|:--:|:--:|
| A | ✅ | ❌ |
| B | ✅ | ✅ |
| C | ❌ | ✅ |

B-spelare är kärnan — enda nivån som kan spela båda. A- och B-matcher blir ungefär lika många totalt.

### 4. Kallelsealgoritmen

Mål: fyll aktiviteten med 10 spelare (9 utespelare + 1 målvakt), håll totalt antal kallelser så jämnt som möjligt över alla spelare.

**Steg:**
1. Filtrera fram behöriga spelare för aktivitetens svårighetsgrad (§3).
2. Sortera de behöriga efter: (1) lägst totalt antal kallelser, (2) vid lika: stjärnmarkerade först, (3) vid fortsatt lika: äldst "senast kallad" först.
3. Målvakt: egen behörighetsgrupp, fylls separat enligt samma rättviselogik.
4. Föreslå topp 10 — admin ser rangordnad lista, kan manuellt justera.
5. Vid bekräftelse: öka `total_kallelser`, uppdatera `senast_kallad` för valda spelare.

**Justerbara parametrar (defaults):** 9 utespelare, 1 målvakt, stjärna som tiebreaker på, räkna kallelser totalt (inte uppdelat per A/B).

> Öppen punkt (aldrig stängd av användaren): exakt fördelningslogik. Ovanstående är ett fungerande förslag.

### 5. Datamodell (Supabase / Postgres)

```
admins            (kopplas till auth.users)
  id, user_id, namn, skapad

players
  id, namn, is_goalkeeper (bool), is_starred (bool),
  total_callups (int), last_called_at (timestamp), skapad

ratings
  id, player_id, admin_id, grade (A|B|C), uppdaterad
  UNIQUE(player_id, admin_id)

activities
  id, namn, difficulty (A|B), datum, tid, plats, skapad

callups
  id, activity_id, player_id, status (proposed|confirmed), skapad
  UNIQUE(activity_id, player_id)
```

Snitt/nivå räknas i en vy eller på klienten från `ratings` — lagras inte.

### 6. Säkerhet (RLS) — kritiskt

- Auth: endast inbjudna admins loggar in (Supabase Auth). Ingen öppen registrering.
- RLS på alla tabeller: varje policy kräver att `auth.uid()` finns i `admins`.
- Ingen anon-nyckel med läsrättigheter till spelardata utan auth.
- Överväg att skapa admins via inbjudan istället för självregistrering.

### 7. Frontend (Vue 3 + Vite)

**Vyer:** Login, Spelare (lista/CRUD/betygsätt/snitt/stjärna/målvakt), Aktiviteter (CRUD), Kallelse (välj aktivitet → förslag → justera → bekräfta).

**Struktur:** Composables för Supabase-anrop, `callupEngine.js` som ren funktion, Pinia om delad state växer.

### 8. Deploy & CI/CD

Pipeline vid push till main: install+lint → tester (särskilt kallelsealgoritmen) → build → deploy (Vercel/Netlify/Pages, ej beslutat).

Secrets: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (anon-nyckeln, låst av RLS). Service-role-nyckeln får ALDRIG in i frontend eller repo.

### 9. Byggordning (iterativt)

1. Setup — Vite+Vue, Supabase-projekt, tabeller+RLS, auth-login.
2. Spelare — CRUD + betygssättning + snittvisning + stjärna/målvakt.
3. Aktiviteter — CRUD.
4. Algoritmen — `callupEngine.js` ren, testad funktion.
5. Kallelsevy — förslag → justering → bekräftelse → uppdatera räknare.
6. CI/CD — GitHub Actions + deploy.
7. Polish — historik, filter, UX.

### Sammanfattning av beslut

- Snitt räcker, men visa antal + vilka admins som betygsatt.
- Fasta brytpunkter för A/B/C.
- Stjärna = informativ + tiebreaker, påverkar inte behörighet.
- Behörighet: A→A-match, C→B-match, B→båda.
- Rättvisa: jämnt totalt antal kallelser.
- 10 kallade (9 utespelare + 1 målvakt).
- Endast admins, hårt RLS-skyddat.

**Öppen punkt kvar:** exakt fördelningslogik i algoritmen — förslaget ovan funkar tills annat specificeras.

## Samarbetsregler för denna användare (gäller alla sessioner i detta repo)

- Svara alltid på svenska.
- Var en rådgivare — ifrågasätt gärna approach om något verkar fel, inte bara en utförare.
- Fråga om OK innan större arbete påbörjas vid oklar scope.
- Lista alltid vad som ska göras och be om explicit OK innan du exekverar (särskilt vid scaffolding/strukturella ändringar).
- **Aldrig commit eller push utan explicit godkännande för just den specifika åtgärden i det specifika ögonblicket** — en tidigare godkänd push betyder inte att nästa är förgodkänd.
- Git-commit-meddelanden skrivs på engelska.
- CSS/SCSS-regler (om/när frontend-styling börjar skrivas på riktigt): ingen CSS i Vue `<style>`-block, externa SCSS-partials i `src/assets/styles/` med nested BEM, semantisk HTML med global type scale — se användarens globala CLAUDE.md för fullständiga detaljer.
