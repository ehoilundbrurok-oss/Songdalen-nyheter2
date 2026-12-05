# SONGDALEN NYHETER

Next.js 15 + TypeScript + Supabase starter for en norsk nettavis med publikumsside og CMS.

## 1. Krav
- Node.js 20.9+
- Supabase-prosjekt
- Cloudflare-konto for publisering

## 2. Lokal oppstart
```bash
npm install
cp .env.example .env.local
```
Fyll inn `NEXT_PUBLIC_SUPABASE_URL` og `NEXT_PUBLIC_SUPABASE_ANON_KEY` fra Supabase → Project Settings → API.

Kjør `supabase/schema.sql` i Supabase SQL Editor. Opprett deretter en bruker i Supabase Authentication → Users. Kopier brukerens UUID og opprett administratorprofil ved å kjøre SQL-kommentaren nederst i schema-filen med riktig UUID.

```bash
npm run dev
```
Åpne http://localhost:3000. Logg inn via `/login`.

## 3. Publisering
### Cloudflare Workers (Next.js)
Dette prosjektet er klargjort med OpenNext-adapteren for Cloudflare Workers.
1. Installer avhengigheter fra prosjektmappen: `npm.cmd install`
2. Koble Cloudflare-kontoen til Wrangler fra terminalen: `npx wrangler login`
3. Legg Supabase-verdiene inn som hemmeligheter/variabler i Cloudflare Workers (Dashboard → Workers & Pages → songdalen-nyheter → Settings → Variables and Secrets): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
4. For lokal forhåndsvisning kan du bruke `.dev.vars` med de samme variablene (ikke del filen eller legg den i Git).
5. Publiser fra prosjektmappen med `npm run deploy`. Første gang åpnes nettleseren for Cloudflare-innlogging/autorisasjon.
Cloudflare kan endre publiseringsflyten; følg eventuelle spørsmål fra Wrangler. Se Cloudflares oppdaterte Next.js-guide: https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/.

## 4. Sikkerhet og roller
- Supabase Auth håndterer passord og sesjoner; passord lagres ikke i denne appens database.
- Rollebasert tilgang kontrolleres på serversiden i `requireAdmin` og håndheves også av Row Level Security.
- Opprett profiler for ansatte i `profiles`. Roller: `admin`, `editor`, `journalist`. CMS-skriveadgang gis foreløpig til admin/editor.
- Ikke legg `SUPABASE_SERVICE_ROLE_KEY` i klientkode. Den er ikke nødvendig for standardfunksjonene i denne versjonen.
- Aktiver MFA for administratorer og konfigurer Supabase backup/PITR etter behov i prosjektets plan.

## 5. Funksjoner i denne leveransen
- Responsiv nyhetsforside med hovedsak, siste nytt og kategorimerking
- Publiserte artikler med egne URL-er
- Søk i artikkeltitler
- Tips oss via e-postklient
- Innlogging og utlogging
- CMS-oversikt med antall publiserte/utkast
- Opprett, rediger, publiser og lagre utkast
- Bildeopplasting til Supabase Storage
- Databasepolicyer med RLS

## 6. Viktige avgrensninger før offentlig lansering
Dette er et kjørbart prosjektgrunnlag, ikke en ferdig driftet nyhetsorganisasjon. Før offentlig lansering må dere blant annet:
- Koble til egen Supabase- og Vercel-konto og verifisere produksjonsdeploy.
- Sette opp domene, e-postadresse, personvern/cookie-informasjon og redaksjonelle kontaktopplysninger.
- Teste alle flyter i det faktiske produksjonsmiljøet.
- Legge til kontrollert planlagt publisering (scheduler/cron), revisjonslogg, brukeradministrasjon, profil-/menyinnstillinger og sikker sletting.
- Legge inn ekte, rettighetsklarerte bilder og redaksjonelt verifiserte saker.
- Gjennomføre sikkerhetsgjennomgang, backup- og gjenopprettingstest, tilgjengelighetstest og SEO-/metadataarbeid.

Ikke publiser eksempelinnhold som faktiske nyheter. Alle redaksjonelle saker må kontrolleres og godkjennes av ansvarlig redaktør.
