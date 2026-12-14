# Demo Factory

App personale per generare demo di siti web per attività locali e contattarle via WhatsApp.

## Stack
- Next.js 14 (App Router) + TypeScript + Tailwind
- Supabase (DB + Auth)
- Google Places API
- Deploy su Vercel

## Setup rapido

1. Clona / estrai il progetto
2. Copia le variabili d'ambiente:

```bash
cp .env.local.example .env.local
```

Compila:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GOOGLE_PLACES_API_KEY`
- `NEXT_PUBLIC_APP_URL`

3. Esegui lo schema SQL su Supabase (file `schema.sql`)

4. Installa e avvia:

```bash
npm install
npm run dev
```

## MVP incluso
- Estrazione dati da Google Places
- Anteprima modificabile
- Template Ristorante responsive
- Pagina pubblica `/demo/[slug]`
- Tracking visite + lead caldo (dopo 3 visite)
- Scadenza automatica a 7 giorni
- Generazione messaggio WhatsApp + link wa.me
- Dashboard con filtri e stati

## Prossimi passi
- Template Palestra / Dentista / Estetico
- Auth completa
- Rinnovo scadenza
- Duplica / elimina demo
- Sottodomini Vercel
