# VideoLink front-end

Next.js app for [VideoLinkBE](https://github.com/AlanKuc97/VideoLinkBE): find someone nearby who shares your interests and
video call them over WebRTC.

## Running

Create `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:8080/api/core/v1/ws
```

```bash
npm install
npm run dev   # http://localhost:9002
```

Browsers only allow camera and location on `localhost` or HTTPS, so opening the app by IP address from another device
does not work over plain HTTP.

## How a call works

`src/lib/callSession.ts` owns one search and the call it leads to: location, signaling socket, polling and the WebRTC
connection. `CallProvider` (`src/context/CallContext.tsx`) sits in the protected layout so the session survives moving
between pages; the pages only display its state. The provider also owns the camera: it opens when the setup screen
appears (for the preview), is lent to each session, and is released only on logout or when the protected pages unmount.
The microphone and camera switches therefore carry over from the preview into every call. The socket must stay open from search to hangup, because closing
it deletes the search or ends the call. Reloading the page therefore ends a call.

## Tests

```bash
npm run typecheck
npx playwright install chromium   # once
npm run test:e2e
```

The end-to-end tests run real calls between two browsers with fake cameras. They need a running backend, by default on
`http://localhost:8080` (override with `E2E_BACKEND_URL`), and create users in its database.
The password reset tests read the reset email from [Mailpit](https://mailpit.axllent.org) at `http://localhost:8025`
(override with `E2E_MAILPIT_URL`), so the backend must send its mail there (`SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`;
the backend's `docker compose` starts Mailpit).
