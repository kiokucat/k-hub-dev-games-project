# SMASH ONLINE — Convex setup

This folder adds a 2-player online room backend to the existing static SMASH game.

## Deployment

The Cloud URL configured in `js/12-online.js` is:

`https://adjoining-rhinoceros-932.ap-southeast-2.convex.cloud`

The dashboard currently showed **Never deployed**. The Cloud URL exists, but the functions in `convex/` must be pushed before the game can use them.

From this folder, in an environment with Node.js available:

```bash
npm install
npx convex dev
```

Sign in when the CLI asks, and select the existing `smash-online` project / development deployment. Keep `npx convex dev` running while testing. It deploys `convex/schema.js` and `convex/rooms.js` to the development deployment.

For a production deployment, use `npx convex deploy` after selecting/configuring the production deployment.

## Browser client

The static game loads the official Convex JavaScript client from esm.sh, so the static game itself does not require a local build. `js/12-online.js` points at the Cloud URL above. Do not add a Deploy Key to the browser code.

## First online build scope

- Room creation / 6-character room codes / room joining
- Two-player lobby, character selection and ready status
- Host starts the match
- Host-authoritative match snapshots and guest input forwarding over Convex subscriptions
- Existing offline modes remain available

This is a casual real-time prototype over Convex WebSockets, not rollback netcode. Latency and motion smoothness should be checked with two separate browsers before treating it as a competitive fighting-game network implementation.
