# roasintheblack.com: ROAS (Rental Owner Accounting Statements)

Free converter for Airbnb hosts. It reads the Airbnb earnings CSV in the browser (nothing is uploaded) and gives one row per reservation, a monthly summary per listing and a printable owner statement, in English, Spanish, Portuguese, Italian and Greek.

## Layout
- `src/app/page.tsx`: homepage with the converter (`src/components/Converter.tsx`)
- `public/roas/`: converter logic as plain browser scripts (parser, strings, fake samples, UI). The page loads them and calls `window.ROASMount`.
- `src/app/converter.css`: converter styles, scoped to `.roas-app`
- `src/app/guides/`: host guides. `src/app/faq/`: FAQ.
- `src/app/blog/`: articles written by the autopublisher (`scripts/publish-blog.js`, run by `.github/workflows/publish-blog.yml`)
- `legacy-redirects.json`: 301 redirects for every URL of the old ad ROAS blog, used in `next.config.ts`

## Commands
- `npm run dev`, `npm run build`, `npm start`
- `npm test`: converter tests (`tests/converter/test.js`) and autopublisher checks (`tests/publish-blog.test.js`)
