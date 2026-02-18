# BoxKeys CLI

## Overview
CLI tool for interacting with the BoxKeys API gateway. Published to npm as `boxkeys`.

## Tech Stack
- TypeScript, compiled to ESM (Node16 module resolution)
- `commander` for CLI framework
- `open` for launching browser
- Config stored at `~/.boxkeys/config.json`

## Commands
```
npm run build      # Compile TypeScript → dist/
npm run dev        # Watch mode
```

## Project Structure
```
src/
├── index.ts          # Entry point, registers all commands
├── config.ts         # Read/write ~/.boxkeys/config.json
├── api.ts            # Fetch wrapper with auth header
└── commands/
    ├── login.ts      # login, whoami, logout
    ├── keys.ts       # keys list / create / revoke
    ├── balance.ts    # balance
    ├── usage.ts      # usage
    └── topup.ts      # topup (opens browser)
```

## Conventions
- All imports use `.js` extensions (required for Node16 ESM)
- API base URL defaults to `https://api.boxkeys.ai`, configurable in `~/.boxkeys/config.json`
- Auth token (JWT) is stored in config and sent as `Authorization: Bearer` header
- Commands that require auth call `requireAuth()` from `api.ts`

## Login Flow
1. CLI sends `POST /v1/auth/login` with `{ email, source: "cli" }` → gets polling token
2. CLI polls `GET /v1/auth/verify-status?token=xxx` every 3s
3. User clicks magic link in email → backend marks token as verified
4. CLI picks up verified status → saves JWT to config
