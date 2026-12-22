# COOPEC-NET Tontine

## Mise en ligne
1. Créer une base Neon.
2. GitHub > Secrets : `DATABASE_URL`, `CLOUDFLARE_API_TOKEN`.
3. GitHub > Variables : `API_URL` = URL du Worker.
4. Terminal : `npx wrangler secret put X` pour `DATABASE_URL`, `ADMIN_CODE`, `SASPAY_API_KEY`, `SASPAY_WEBHOOK_SECRET`.
5. `git push`.
6. SasPay : webhook vers `https://<worker>/api/webhook`.
7. Production : `SASPAY_URL=https://api.saspay.me/api/v1` dans `wrangler.toml`.

## Reversements automatiques
SasPay exige une IP en liste blanche. Cloudflare n’a pas d’IP fixe.
Lancer `scripts/payout-relay.mjs` sur un VPS (HTTPS), ajouter son IP chez SasPay,
puis définir `SASPAY_PAYOUT_URL=https://votre-relais`.

## À vérifier avant production
- Codes opérateurs (bouton « Opérateurs »), dans `public/app.js`.
- Test complet en sandbox.
- Agrément : collecte de fonds réglementée (BCEAO).

## Mobile
Actions > Mobile : artefacts `apk` et `ipa`.
APK de test (debug). IPA non signée : compte Apple Developer requis.

## Neon Auth
1. Projet Neon : Postgres et Better Auth activés.
2. Copier l’URL Auth dans `NEON_AUTH_URL` (`wrangler.toml`).
3. Neon > Auth > Domaines : ajouter l’adresse du Worker.
4. Garder la vérification d’e-mail à l’inscription désactivée.
5. Production : SMTP personnalisé.
