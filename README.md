# Zeleni Asistent

Mobilna aplikacija i REST backend za ličnu kolekciju biljaka. Vlasnik vodi evidenciju njege, podešava podsjetnik na telefonu i pita AI savjetnika koji koristi vrstu biljke, lokaciju, osvjetljenje i nedavne zapise.

- GitHub: https://github.com/HalilZecovic/zeleni-asistent-backend
- Miro tabla: **dodati javni link nakon izrade table** (sadržaj i skice su pripremljeni u [`docs/miro-board-outline.md`](docs/miro-board-outline.md)).

## Tehnologije

- Node.js 20+, Express 5 i JSON REST API.
- Supabase PostgreSQL, Supabase Auth i Row Level Security.
- Zod validacija; OpenAI-kompatibilan Chat Completions API za AI odgovore. API ključ modela ostaje samo na backend serveru.

## Pokretanje backenda

1. U Supabase **SQL Editor** izvrši `supabase/migrations/202611260001_initial_schema.sql`.
2. Kopiraj `.env.example` u `.env` i podesi `SUPABASE_URL` i `SUPABASE_PUBLISHABLE_KEY`.
3. U glavnom folderu instaliraj Node.js pakete i pokreni backend:

```bash
npm install
npm test
npm run dev
```

Server podrazumijevano radi na `http://localhost:3000`, a `GET /health` provjerava da li je pokrenut. Na Windows PowerShell-u koristi `npm.cmd install`, `npm.cmd test` i `npm.cmd start`.

AI može raditi bez plaćenog API ključa preko Ollama-e na tvom računaru. Instaliraj Ollama, preuzmi model, pa u backend `.env` postavi `AI_API_KEY=` (prazno), `AI_BASE_URL=http://127.0.0.1:11434/v1` i `AI_MODEL=qwen2.5:3b`. Pokreni Ollama i backend dok koristiš AI; Ollama model se izvršava lokalno. Za udaljeni AI provider potreban je njegov API ključ. Nikad ne stavljaj API ključeve u mobilnu aplikaciju ili Git. `.env` je ignorisan u Git-u.

## Mobilna aplikacija (Expo Go)

1. U posebnom terminalu uđi u `mobile/` i kopiraj `mobile/.env.example` kao `mobile/.env`.
2. U `EXPO_PUBLIC_API_URL` postavi LAN IP adresu računara, npr. `http://192.168.1.25:3000/api/v1`. Telefon i računar moraju biti na istoj Wi-Fi mreži; telefonska aplikacija ne može koristiti `localhost` računara.
3. U `mobile/` pokreni `npm install`, pa `npx expo start`. Skeniraj QR kod pomoću Expo Go. Projekat koristi Expo SDK 58.
4. Backend mora istovremeno raditi u drugom terminalu. Ako Windows pita za mrežni pristup, dozvoli ga za privatnu mrežu.

`npm run build:apk` pokreće EAS Android APK build nakon prijave u Expo/EAS nalog. Podešavanja su u `mobile/eas.json`.

Lokalni podsjetnik za njegu koristi native notifikacije telefona. AI razgovor traži funkcionalan backend AI provider ključ i raspoložive kredite. Odgovori su informativni savjeti, ne pouzdana dijagnoza bolesti biljaka.

## Struktura i tok zahtjeva

- `src/server.js` pokreće HTTP server; `src/app.js` dodaje middleware i rute.
- `src/routes/` definiše putanje i HTTP metode.
- `src/controllers/` pretvara rezultat servisa u HTTP/JSON odgovore.
- `src/services/` sadrži poslovnu logiku, Supabase upite i AI provider integraciju.
- `src/middleware/` obrađuje token, validaciju, 404 i greške.
- `src/config/` učitava environment varijable i pravi Supabase klijente.
- `supabase/migrations/` čuva relacijsku šemu, seed vrste, funkcije i RLS pravila.
- `postman/` sadrži uvozivu kolekciju za API demonstraciju.
- `mobile/` je React Native/Expo aplikacija, sa file-based ekranima, sigurnim čuvanjem sesije i podsjetnicima.
- `docs/miro-board-outline.md` sadrži sadržaj za obaveznu Miro tablu i skice sedam ekrana.

Tok: HTTP zahtjev → Express middleware → ruta → autentifikacija/validacija → kontroler → servis → Supabase ili AI provider → JSON odgovor. Za pristup tabelama API koristi publishable ključ zajedno sa korisničkim JWT-om; RLS u bazi ograničava privatne podatke na vlasnika.

## Entiteti i bezbjednost podataka

`profiles` je vezan za Supabase Auth korisnika; `plant_species` sadrži katalog vrsta; `user_plants` povezuje vlasnika sa konkretnom biljkom i njenim uslovima; `care_events` bilježi zalivanje i ostalu njegu; `ai_sessions` i `ai_messages` čuvaju razgovore i kontekstualne savjete. Svaki korisnik čita i mijenja samo svoje biljke, događaje njege i AI sesije. Katalog vrsta dostupan je prijavljenim korisnicima.

## API endpointi

Za zaštićene zahtjeve pošalji `Authorization: Bearer <access_token>`.

| Metod | Endpoint | Funkcija |
|---|---|---|
| POST | `/api/v1/auth/register` | Registracija sa emailom, lozinkom i imenom |
| POST | `/api/v1/auth/login` | Prijava i dobijanje access tokena |
| POST | `/api/v1/auth/refresh` | Obnova istekle sesije pomoću refresh tokena |
| POST | `/api/v1/auth/logout` | Opoziv tekuće sesije |
| GET | `/api/v1/plants/species` | Katalog vrsta biljaka |
| GET/POST | `/api/v1/plants` | Lista mojih biljaka / dodavanje biljke |
| GET/PATCH/DELETE | `/api/v1/plants/:id` | Detalji, izmjena i brisanje moje biljke |
| GET/POST | `/api/v1/plants/:id/care-events` | Istorija njege i novi događaj |
| POST | `/api/v1/ai/ask` | Pitanje o biljci uz kontekst vrste i njege |
| GET | `/api/v1/ai/sessions` | Moji sačuvani AI razgovori |
| GET | `/api/v1/ai/sessions/:id/messages` | Poruke u mom razgovoru |

Tijelo pitanja: `{"question":"Zašto joj žute listovi?","plant_id":"UUID"}`. Za nastavak razgovora dodaje se `session_id`. Odgovor sadrži `data.session_id` i `data.answer`. Za čitanje ili nastavak razgovora primjenjuju se RLS i provjera vlasništva.

## Demonstracija u Postmanu

Uvezi `postman/zeleni-asistent.postman_collection.json`, pokreni server, registruj korisnika i prijavi se. Kopiraj `data.session.access_token` iz odgovora prijave u kolekcijsku varijablu `token`. Zatim dohvati vrste, dodaj biljku, upiši njegu i pitaj AI savjetnika. Sačuvaj `data.id` biljke u `plantId`, `data.id` vrste u `speciesId`, a `data.session_id` AI odgovora u `sessionId`. Za registraciju sa uključenom email potvrdom potvrdi poruku prije prijave.
