# Amine Roadmap

## Phase 0 — Foundation (done)

- [x] Electron + React + TypeScript scaffold
- [x] Secure main / preload / renderer split
- [x] Typed IPC with Zod validation
- [x] Atomic JSON settings store
- [x] Ukrainian and English UI
- [x] Tailwind theme, Zustand state
- [x] ESLint, Prettier, Vitest, CI
- [x] Production CSP and dev CSP
- [x] electron-builder configuration
- [x] Headless VNC preview script

## Phase 1 — Vanilla installation and launch (in progress)

Goal: install a vanilla Minecraft version and launch it offline with a local
profile and a detected Java runtime.

### Tasks

- [ ] Shared contracts and Zod schemas for versions, profiles, install progress and launch logs
- [ ] `VersionService`: fetch and cache the Mojang version manifest, expose releases/snapshots
- [ ] `JavaService`: scan system Java installations, read required major version
- [ ] `InstallService`: download and verify vanilla client, libraries and assets with progress and cancellation
- [ ] `ProfileService`: profile CRUD in `profiles.json`, create isolated `instances/<id>/game`
- [ ] Offline account: deterministic UUID from `OfflinePlayer:<name>`
- [ ] `LaunchService`: build arguments with `@xmcl/core`, spawn Java, stream logs and exit code
- [ ] IPC events for install progress and game logs
- [ ] UI: Versions page, profile selector, install progress, Play button, console
- [ ] Persist selected profile and last played version
- [ ] Unit tests for schemas, profile store and version filtering
- [ ] Runtime check: install and launch a release version offline

### Acceptance

- A release version can be installed from the Versions page with visible progress.
- Missing files are repaired on the next install attempt.
- The installed version launches from the Play button using a detected Java 21+ runtime.
- Game output is visible in the launcher console and the exit code is reported.
- No game assets, jars or account tokens are committed to the repository.

## Phase 2 — Accounts and skins

- Microsoft OAuth (authorization code + PKCE) with encrypted token storage
- Ely.by Yggdrasil login
- Account list, refresh, logout
- Skin preview and skin management
- Online launch with the selected account

## Phase 3 — Mod loaders and Java management

- Fabric and Quilt installation
- Forge and NeoForge installer workflows
- Automatic Java runtime download via the Mojang runtime manifest
- Profile per loader and version
- Loader-aware launch arguments

## Phase 4 — Release polish

- Icons and branding
- NSIS, AppImage/deb, dmg targets
- Auto-update via electron-updater
- Crash reporting and diagnostics
- Complete `uk`/`en` translations

## Later

- Fully isolated instances
- Modrinth/CurseForge modpacks
- OptiFine
- World and resource pack management
- Discord Rich Presence
