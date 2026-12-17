# Hogwarts Life Simulator — starter website

An unofficial, fan-made Hogwarts social-life simulator starter. It includes:
- Dark-academia responsive phone-style interface
- Six separate local save slots (3 Harry Potter era, 3 Marauders era)
- Character profile editor
- Individual character message threads
- AI chat endpoint for Cloudflare Workers AI
- Group-chat landing page
- Calendar with manual event creation
- Instagram-style player posts
- Memories scrapbook
- Hogwarts location browser
- Local save export

## Important limitations

This is a working starter, not the entire ambitious simulator specification. Group chats are currently a landing page, social feeds are player-created only, and messages do not yet autonomously arrive while the site is closed. Event extraction from chat, true multiplayer, cloud account sync, autonomous NPC schedules, Snap, and full relationship simulation still need implementation.

Saves are stored in the browser's local storage. They do not automatically sync across devices. The AI endpoint needs a Cloudflare Workers AI binding. Free plan allowances and model availability can change; check Cloudflare's current pricing before publishing. Never put an AI API key in frontend code.

## Run locally

1. Install Node.js (LTS).
2. Download/unzip this project.
3. Open a terminal in this folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local address Vite prints.

## Publish with Cloudflare Pages

1. Create a GitHub account and a Cloudflare account.
2. Create a new GitHub repository and upload the contents of this folder (not the ZIP itself).
3. In Cloudflare, open Workers & Pages → Create → Pages → Connect to Git.
4. Select the repository.
5. Set build command to `npm run build`.
6. Set build output directory to `dist`.
7. Deploy.

The included `functions/api/chat.js` is a Pages Function. In Cloudflare Pages project settings, configure a Workers AI binding named `AI` (binding name must be exactly `AI`). Follow Cloudflare's current documentation for enabling Workers AI for a Pages project. If the binding is unavailable on your account/plan, the website still loads, but AI chat will show a setup notice.

## GitHub Pages note

GitHub Pages can host the static frontend, but it cannot securely run the included server-side AI endpoint. Use Cloudflare Pages for this project so the AI request stays server-side.

## Fan project notice

This is an unofficial, noncommercial fan-made project and is not affiliated with or endorsed by J.K. Rowling, Warner Bros., or the Harry Potter rights holders. Use original artwork and dialogue; do not include copyrighted book text or official assets.
