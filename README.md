# COOPEC-NET Tontine

## Mise en ligne : Pages (site) + Worker (cron)
1. Créer une base Neon (Postgres + Better Auth).
2. GitHub > Secrets : `DATABASE_URL`, `CLOUDFLARE_API_TOKEN`. Variable : `API_URL` = `https://coopecnet.pages.dev`.
3. `git push` : GitHub Actions applique `schema.sql` et déploie le Worker.
4. Worker `coopec-tontine` > Variables and Secrets : secrets `DATABASE_URL`, `SASPAY_API_KEY`.
5. Créer le projet Pages `coopecnet` depuis le dépôt : preset `None`, build `npm run build:pages`, sortie `public`.
6. Pages > Variables and Secrets : `DATABASE_URL`, `ADMIN_CODE`, `SASPAY_API_KEY`, `SASPAY_WEBHOOK_SECRET`, `NEON_AUTH_URL`, `SASPAY_URL`. Redéployer.
7. Neon > Auth > Domaines : `https://coopecnet.pages.dev`.
8. SasPay : webhook vers `https://coopecnet.pages.dev/api/webhook`.
9. Production : `SASPAY_URL=https://api.saspay.me/api/v1` (Pages et `wrangler.toml`).

## Reversements automatiques
SasPay exige une IP en liste blanche. Cloudflare n’a pas d’IP fixe.
Lancer `scripts/payout-relay.mjs` sur un VPS (HTTPS), ajouter son IP chez SasPay,
puis définir `SASPAY_PAYOUT_URL=https://votre-relais` (Pages et Worker).

## À vérifier avant production
- Codes opérateurs (bouton « Opérateurs »), dans `public/app.js`.
- Test complet en sandbox.
- Agrément : collecte de fonds réglementée (BCEAO).

## Mobile
Actions > Mobile : artefacts `apk` et `ipa`.
APK de test (debug). IPA non signée : compte Apple Developer requis.

## Neon Auth
1. Projet Neon : Postgres et Better Auth activés.
2. Copier l’URL Auth dans `NEON_AUTH_URL` (variables Pages).
3. Neon > Auth > Domaines : ajouter l’adresse Pages.
4. Garder la vérification d’e-mail à l’inscription désactivée.
5. Production : SMTP personnalisé.

## APK sur Pages
Pages ne contient pas l’APK : le bouton Android est masqué. Pour l’afficher, ajouter dans `public/config.js` :
`window.APK_URL='https://<adresse-du-worker>/downloads/coopec-net.apk';`

## Diagnostic
`/api/health` : à supprimer de `src/index.js` avant la production.

## Limite connue
Un reversement resté « En cours » sans référence SasPay (coupure réseau) se vérifie à la main sur SasPay.

## v41
- Organisateur : Profil > Devenir organisateur (secret ADMIN_CODE, long et privé).
- Production : SASPAY_URL=https://api.saspay.me/api/v1 et clé sk_live (Pages ET Worker, wrangler.toml).
- Reversements : IP fixe en liste blanche SasPay (scripts/payout-relay.mjs, variable SASPAY_PAYOUT_URL).
