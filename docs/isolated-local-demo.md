# Isolated local demonstration candidate

Pinned upstream: `51337f7f250459af61a7cf92b7b0015d59faed5c` (Claw3D 0.1.4, MIT). This branch is a local evaluation aid, not a deployed OFC or production integration.

Requirements: Node.js 20.19+ or 22, npm, access to the package registry; ports 3000 and 18789 unused. In a clean checkout, inspect dependency lockfile and upstream code before installing.

```sh
npm ci --ignore-scripts
npm run build
node scripts/isolated-local-demo.mjs
```

Open http://127.0.0.1:3000/office and choose Demo backend if prompted. The launcher starts the existing demo gateway first, checks readiness, starts Studio on loopback, creates a fresh temporary settings directory and does not forward the caller's API keys or real runtime configuration. Ctrl+C stops both child processes. Temporary state is retained for inspection. Do not connect any real runtime or enter secrets. This is not a security sandbox: upstream code and dependencies can still access the host's filesystem/network with the process's rights; use a disposable OS account or isolated local environment. Never expose the local launcher via a public tunnel or bind it publicly.

Cloudflare compatibility: upstream uses a custom Node HTTP server, WebSocket upgrade/proxy and local filesystem state. A conventional Next adapter alone does not replace that runtime. For an edge-native candidate, extract/reuse the client and office builder, replace the Studio proxy and filesystem with reviewed server-side adapters, use fixed allowlisted targets and real authorization, and test the asset licenses, rendering, and the runtime contract. Do not create or connect additional cloud resources without an approved deployment plan. No private project configuration belongs in this public fork.

Status: source preparation only; no build, browser tests or remote deployment executed in this environment. Main branch remains unmodified.
