# get-community.vercel.app

One-page download site for the Community desktop app (Vite + React + GSAP, React Bits ScrollExpand + ScrollStack).

    npm install
    npm run dev      # local
    npm run build    # -> dist/  (Vercel auto-detects Vite)

## Things to change
- `src/config.js` -> `DOWNLOAD_URL`: link to your .exe (GitHub Releases recommended, installers are too big for /public).
- `public/app-preview.webp`: stylised preview used by ScrollExpand. Replace with a real screenshot (16:10, ~2400x1500) any time.
- Copy lives in `src/App.jsx`, colours/tokens at the top of `src/styles.css`.
# get-community
