# COOPEC-NET
- `mobile/` : application React Native (web, Android, iOS).
- `src/` : serveur (Cloudflare Pages + Worker cron). `schema.sql` : base.
- Site : `npm run build:pages` (sortie `public`, générée).
- Local : `cd mobile && npm install && npm start`.
- APK et IPA : GitHub Actions.
- Organisateur : Profil > Devenir organisateur (ADMIN_CODE).
- Production : SASPAY_URL=https://api.saspay.me/api/v1, clé sk_live (Pages et wrangler.toml).
- Reversements : IP fixe en liste blanche (scripts/payout-relay.ts, SASPAY_PAYOUT_URL).

## Deux applications
- Membres : `npm run build:pages`, sortie `public`.
- Organisateur : second projet Pages, `npm run build:admin`, sortie `public-admin`.
- Site d’accueil et connexion : `web/` (Next.js). Application membre web : `/app`.
