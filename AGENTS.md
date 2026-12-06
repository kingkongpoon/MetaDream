# AGENTS.md

## Repo shape

无论前端还是后端，都不用直接运行服务，我需要自己手动运行服务。

原来参照网页 https://xxxxx.dev/ xxxxx 的内容都换成 MetaDream

禁止agent自动提交git add，git commit,git push 等操作，只能给出提示，不能直接执行操作。

- Two independent subprojects with no root manifest, workspace, CI, or shared tooling. Run all commands inside `frontend/` or `backend/`.
- `frontend/` — Vue 3 + TypeScript + Vite static marketing page (zh-CN). Sections are assembled in `src/App.vue`; there is no router, state library, or API call.
- `backend/` — Python 3.13 project managed by `uv`. `main.py` exposes a FastAPI app (`main:app`) with `GET /health` and `POST /api/chat`; the frontend does not call it yet.
- `frontend/` and `backend/` may show as untracked in git; they are the real project, not leftovers. Don't clean them up.

前后端功能都需要按功能分号模块和文件，不能所有代码写在一个文件里。

## Commands

Frontend (use npm; `package-lock.json` is authoritative):

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173   # root README's "--iport" is a typo
npm run build                                  # vue-tsc -b typecheck, then vite build
npm run preview
```

- Do not start dev/preview/API servers; the user runs those manually.
- No lint or test script exists. `npm run build` is the only verification; it fails on unused locals/params (`noUnusedLocals` / `noUnusedParameters`).
- Append `?no-anim` to the URL to skip viewport reveal animations for screenshots or visual checks.
- `dist/` and `node_modules/` are ignored build/dependency output — never edit them.

Backend (use uv; `uv.lock` is authoritative):

```bash
cd backend
uv sync
uv run uvicorn main:app --reload --port 8000
uv lock                 # after editing pyproject.toml dependencies
```

- Config is read from `backend/.env` (gitignored) via `python-dotenv`; start from `.env.example`. Never commit real keys.
- `POST /api/chat` takes `{"messages": [{"role": "user", "content": "..."}]}` and returns `{"reply": "..."}`; send the full history each turn. CORS defaults to the Vite dev origins.
- No backend tests, lint, or formatting config.

## Frontend conventions

- Every component uses `<style scoped>`; shared design tokens, resets, and utilities live in `src/style.css`. Reuse its CSS variables instead of new hard-coded colors.
- Visuals/icons are pure CSS or inline SVG; promo assets are local under `public/assets/black-friday/`. Keep the page offline-capable — do not add external images, fonts, or CDN references.
- `src/composables/useReveal.ts` reveals every `.reveal` element globally. Add the class instead of writing per-component IntersectionObservers.
- Page copy is Chinese (`lang="zh-CN"`); preserve the locale when editing content.
