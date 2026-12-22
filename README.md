# Pas à Pas — Ma routine bien-être au quotidien

Application web simple, très lisible et bienveillante pour accompagner une routine quotidienne douce pour le foie.

Cette version fonctionne **en toute autonomie** sans serveur ni compte : les données sont enregistrées directement sur l’appareil (`localStorage`), avec **export et import de sauvegarde JSON** intégrés dans l’onglet *Mon Programme*.

Elle est hébergée sur **GitHub Pages** : https://duncantom.github.io/pas-a-pas/
Elle reste aussi configurée pour être déployée en une commande sur **Cloudflare Workers** (Static Assets).

## Lancer en local

```bash
npm install
npm run dev
```

## Déployer sur Cloudflare Workers

1. Connectez-vous une première fois à votre compte Cloudflare :
   ```bash
   npx wrangler login
   ```
2. Compilez et déployez :
   ```bash
   npm run deploy
   ```

Vous pouvez aussi pousser ce dossier sur un dépôt GitHub/GitLab et le relier à **Cloudflare Workers Builds** (commande de build : `npm run build`, dossier de sortie : `dist`).

## Installer sur un téléphone ou une tablette

Une fois l’application ouverte dans Safari (iPhone/iPad) ou Chrome (Android) :
- Touchez **Partager** (iOS) ou le menu **⋮** (Android).
- Choisissez **« Sur l’écran d’accueil »** / **« Installer l’application »**.

Elle s’ouvrira alors plein écran, comme une vraie application, avec son icône **Pas à Pas**.

## Sauvegarde & évolution future

- Depuis **Mon Programme → Sauvegarde & Transfert**, il est possible de télécharger une sauvegarde `.json` ou de la recharger sur un autre appareil.
- Toute la logique de stockage est isolée dans `src/storage/storage.ts` : si vous souhaitez plus tard une synchronisation automatique entre téléphone et tablette, il suffira de relier ce module à **Cloudflare D1** ou **KV**.
