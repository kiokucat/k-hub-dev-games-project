# SMASH ONLINE — Convex setup and performance notes

This is Phase 1 of the Convex-only online experiment. All room, input, and match-state synchronization goes through the existing Convex deployment. It does not use WebRTC, Cloudflare Workers, Durable Objects, or a separate game server. The browser still loads the existing Convex JavaScript SDK from the current esm.sh CDN import; that CDN serves the library and is not a game-state transport.

## Deploy the updated backend

Run from this `smash/` directory in the existing GitHub Codespace:

```bash
npm install
npx convex dev --once
```

Select the existing `smash-online` project and its development deployment. The updated schema adds `roomStates` and `roomInputs` tables. Existing room metadata remains in `rooms`.

For production, configure/select the production deployment and run:

```bash
npx convex deploy
```

Do not put a Convex deploy key in browser code. The browser only uses the public deployment URL and per-room player token.

## What changed in this build

- Lobby metadata is stored in `rooms` only.
- Host snapshots are stored in `roomStates`.
- Guest input is stored in `roomInputs`.
- Lobby subscriptions no longer receive every game snapshot/input update.
- The host sends at most one snapshot mutation at a time (nominally every 100 ms).
- The guest sends the latest input state at most once every 80 ms; the lightweight polling callback runs every 40 ms, and outstanding mutations are coalesced rather than queued.
- Cosmetic particles, hit flashes, camera shake and trails are no longer serialized to Convex.
- The guest applies each snapshot once and interpolates player positions locally between snapshots.
- Online matches enable the game's reduced-effects mode and cap canvas pixel ratio at 1x without changing the user's saved graphics preference.
- The online HUD shows a smoothed Convex request round-trip time (RTT) estimate. This is the browser-to-Convex-and-back time for its own mutation, not a direct player-to-player ping.

These changes are intended to reduce avoidable database traffic, prevent a backlog of stale mutations, and make guest rendering smoother. They do not make Convex a dedicated 60 FPS game server, and they do not remove the current host-browser authority: the host's game tab must remain active during a match.

A Convex-only server-tick experiment is possible as a separate prototype, but it would require porting the gameplay simulation out of the browser rendering loop. Convex scheduled functions are durable queued jobs that run after a requested delay; the documentation does not promise frame-accurate or fixed-rate execution. Therefore this experiment must not be presented as a replacement for a real-time 60 FPS simulation. The current build deliberately keeps the proven browser-host model while reducing its Convex traffic. Low-latency results depend on device, connection, snapshot size, and Convex service conditions.

## Test checklist

1. Open the published static game on two separate browsers/devices.
2. Create a room on one device and join from the other.
3. Confirm lobby character/ready status updates.
4. Start a match and test movement, jumping, attacks, damage, knockback, items and stage gimmicks.
5. Compare both displays for stutter and delayed inputs.
6. Record the average and worst-case delay for movement, attacks, and knockback.
7. Repeat with one low-powered device and one desktop browser.

The current prototype is casual two-player synchronization, not rollback netcode or a competitive low-latency fighting-game stack.
