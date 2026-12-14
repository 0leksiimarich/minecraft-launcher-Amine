# AGENTS.md

## Project

Amine is a cross-platform Minecraft launcher. The repository currently contains
the Phase 0 foundation. Read `ROADMAP.md` for current progress and next tasks.

## Commands

| Command                | Purpose                                     |
| ---------------------- | ------------------------------------------- |
| `npm install`          | Install dependencies                        |
| `npm run dev`          | Electron + Vite dev server                  |
| `npm run build`        | Typecheck and build production bundles      |
| `npm run build:unpack` | Build and create `dist/<platform>-unpacked` |
| `npm run typecheck`    | TypeScript checks for node and web projects |
| `npm run lint`         | ESLint                                      |
| `npm run format`       | Prettier write                              |
| `npm run test`         | Vitest unit tests                           |
| `npm run dist`         | Build platform installers                   |

Run `npm run format:check && npm run lint && npm run typecheck && npm test`
before finishing a task.

## Stack and pinned versions

- Electron 45, electron-vite 6, Vite 8
- React 19, TypeScript 5.9, Tailwind CSS 4, Zustand 5
- Zod 4, i18next 27
- Minecraft: `@xmcl/core` `2.15.1`, `@xmcl/installer` `6.1.2`, `@xmcl/user` `4.4.2`

TypeScript is pinned to 5.9 because `typescript-eslint` does not support TS 7 yet.
The XMCL packages are pinned because `@xmcl/core@2.16+` and
`@xmcl/installer@6.3+` depend on an unpublished `@xmcl/unzip@2.2.1`. Do not
upgrade them until that package is published.

## Architecture

```
src/main        Electron main process
  ipc/          ipcMain handlers, input validation
  services/     settings, paths, (future) versions, java, install, launch
  store/        atomic JSON store
src/preload     contextBridge typed API (window.amine)
src/renderer    React UI, i18n, Zustand state
src/shared      IPC contracts, Zod schemas, constants
```

Security invariants:

- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`
- renderer never touches fs/network directly; everything goes through typed IPC
- validate every IPC input with Zod
- no secrets or access tokens in logs or files outside encrypted storage
- production CSP is injected at build time in `electron.vite.config.ts`
- dev CSP is set by `src/main/index.ts` and allows Vite HMR

## Conventions

- No code comments unless strictly necessary.
- Prettier: no semicolons, single quotes, width 100.
- Use `@shared/*` and `@renderer/*` aliases.
- Keep IPC contracts in `src/shared/ipc.ts`, validation in `src/shared/schemas.ts`.
- New persistent data goes through `JsonStore` (atomic temp file + rename).
- UI text goes through i18next (`uk` and `en` locales).

## Paths

Launcher root:

- Windows: `%APPDATA%\Amine`
- macOS: `~/Library/Application Support/Amine`
- Linux: `~/.local/share/Amine`

Electron userData (settings, future tokens):

- Windows: `%APPDATA%\Amine`
- macOS: `~/Library/Application Support/Amine`
- Linux: `~/.config/Amine`

Shared game files live in `<launcherRoot>/shared`, per-profile game data in
`<launcherRoot>/instances/<id>/game`.

## Headless development (Codespaces)

The container has no display. A VNC preview stack is available:

```bash
sudo apt-get install -y --no-install-recommends xvfb x11vnc fluxbox novnc websockify
npm run build:unpack
./scripts/codespace-preview.sh
```

Open the printed noVNC URL. The script is idempotent and serves noVNC from
`/tmp/amine-novnc` with a redirect from `/`.

To stop: `pkill -x amine-launcher; pkill -f '[w]ebsockify'; pkill -x x11vnc;
pkill -x fluxbox; pkill -x Xvfb`

For runtime checks, launch with `--remote-debugging-port=9222` and inspect via
the Chrome DevTools Protocol (the renderer exposes `window.amine`).

## Phase 1 entry points

Implement in this order:

1. Shared contracts: version, profile, install progress and launch log types.
2. `VersionService`: cached Mojang version manifest, release/snapshot filtering.
3. `JavaService`: scan system runtimes, match `javaVersion.majorVersion`.
4. `InstallService`: vanilla download/verify with progress and cancellation.
5. `ProfileService`: profile CRUD on top of `JsonStore` and instance directories.
6. `LaunchService`: offline profile UUID, `@xmcl/core` launch, log streaming.
7. UI: enable Versions nav, profile selector, install progress, console.

Do not bundle Mojang assets or game jars in the repository.
