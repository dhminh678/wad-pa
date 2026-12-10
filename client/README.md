# GradStudio frontend (PA#3, kept for PA#4)

This directory contains the React/Vite application. In PA#4 it talks to the Express server in `../server/` through relative `/api/...` paths (Vite proxies `/api` and `/uploads` to `http://localhost:3001`). The repository root README is the main setup guide; the PA#2 HTML prototype is archived in `../docs/pa2/prototype/`.

From this directory:

```powershell
npm ci
npm run dev
npm run lint
npm run build
```

Start the API in a separate terminal: the PA#4 server (`cd server; npm start`, see `../BACKEND.md`), or the PA#3 mock from the repository root for comparison:

```powershell
node mock/server.mjs
```

See [`../README.md`](../README.md) and [`../BACKEND.md`](../BACKEND.md) for the server and demo accounts; the archived [PA#3 `FRONTEND.md`](../docs/pa3/FRONTEND.md) and [PA#3 README](../docs/pa3/README-goc-PA3.md) describe mock modes, routes and the regression scripts.
