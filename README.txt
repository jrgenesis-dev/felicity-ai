FELICITY AI v1.2 — MOBILE-FIRST CLOUD-READY PACKAGE

YES: after this site is deployed to a public HTTPS host, you can open it directly on Android. Your PC does not need to be on. You can add it to your Android home screen as a PWA.

DEPLOY WITH CLOUDFLARE PAGES (STATIC)
1. Extract this ZIP.
2. Upload the CONTENTS of this folder to a GitHub repository (index.html must be at repository root; include static/, manifest.json and sw.js).
3. In Cloudflare Dashboard choose Workers & Pages > Create > Pages > Connect to Git.
4. Select the repository.
5. Framework preset: None. Build command: leave blank. Build output directory: / (if Cloudflare asks for a directory, use the repository root setting supported by the Pages setup; alternatively upload the files using Direct Upload).
6. Deploy. Use the *.pages.dev HTTPS address on your Android phone.
7. In Chrome choose menu > Add to Home screen / Install app.

This is a static PWA: screenshots, watchlist and journal are stored locally in the browser/device. Data does not sync automatically between devices.

CURRENT CAPABILITIES
- Mobile-first responsive dashboard and installable PWA shell.
- Stocks, forex, crypto, indices and Pocket Option OTC categories.
- Short-term and long-term horizon labels.
- Screenshot capture/upload and preview.
- Rule-based directional alignment score using observations entered by user.
- Watchlist and journal stored locally; CSV export.

NOT YET IMPLEMENTED
- It does not use computer vision/OCR to automatically interpret screenshot chart patterns.
- It does not connect to a live quote API or automatically scan fresh prices.
- It does not retrieve company fundamentals, financial statements, earnings or news.
- Active live market scanning is not available in this build.
- No Pocket Option account connection or trade execution.

OTC WARNING
Pocket Option OTC prices are platform-generated. Do not substitute public-market forex feeds for OTC chart data.

SECURITY
Do not put private market-data API keys in frontend JavaScript or a public GitHub repository. A secure backend/Cloudflare Worker with server-side secrets is needed for provider APIs.
