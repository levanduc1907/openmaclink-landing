# OpenMacLink website

A static page in `public/`, served by a Cloudflare Worker (`wrangler.jsonc`, no build step).

- Try it: `python3 -m http.server 8088 --directory public`, then open http://127.0.0.1:8088
- Deploy command on Cloudflare: `npx wrangler deploy`
- `/download/OpenMacLink.dmg` and `/download/OpenMacLink.apk` lead to the newest GitHub Release of this repository. Attach both files, with those names, to each release.
