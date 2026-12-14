# Amine Launcher

Cross-platform Minecraft launcher built with Electron, React and TypeScript.

## Status

Phase 0 (foundation) is complete:

- secure main / preload / renderer architecture
- typed IPC with Zod validation
- persisted, schema-checked settings
- Ukrainian and English UI scaffolding
- lint, formatting, typecheck, unit tests and CI

Next: Phase 1 — Minecraft version installation and launching. See
[`ROADMAP.md`](ROADMAP.md) and [`AGENTS.md`](AGENTS.md).

## Requirements

- Node.js 22.12 or newer
- npm 10 or newer
- Linux desktop builds need the usual Electron GUI libraries

## Development

```bash
npm install
npm run dev
```

### Preview in GitHub Codespaces

Headless containers need a virtual display:

```bash
sudo apt-get install -y --no-install-recommends xvfb x11vnc fluxbox novnc websockify
npm run build:unpack
./scripts/codespace-preview.sh
```

Open the printed noVNC URL (or forwarded port `6080`). The port is private, so
only authenticated GitHub users with access to the codespace can connect.

## Scripts

| Script              | Purpose                                  |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start Electron with the Vite dev server  |
| `npm run build`     | Typecheck and build production bundles   |
| `npm run start`     | Preview the production build             |
| `npm run typecheck` | TypeScript checks for main and renderer  |
| `npm run lint`      | ESLint                                   |
| `npm run format`    | Format with Prettier                     |
| `npm test`          | Run unit tests with Vitest               |
| `npm run dist`      | Package installers with electron-builder |

## Stack

- Electron 45, electron-vite 6, Vite 8
- React 19, TypeScript 5.9, Tailwind CSS 4, Zustand
- Zod 4 for IPC and settings validation
- i18next / react-i18next for `uk` and `en`
- `@xmcl/core`, `@xmcl/installer` and `@xmcl/user` for Minecraft

`@xmcl/core` and `@xmcl/installer` are pinned to `2.15.1` and `6.1.2`: newer
releases reference an unpublished `@xmcl/unzip` version, so they cannot be
installed yet.

## Structure

```
src/main        Electron main process, IPC handlers, services, stores
src/preload     Typed contextBridge API
src/renderer    React UI, i18n, Zustand state
src/shared      IPC contracts, Zod schemas, constants
```
