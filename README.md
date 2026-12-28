# Random Connect

A login-free, anonymous, real-time text chat starter project.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000` in your browser.

## Deploy
Deploy this Node.js application to a host that supports persistent Node servers and WebSockets (for example, Render, Railway, or a VPS). Set the start command to `npm start`. Use HTTPS in production.

## Important before public launch
This is a starter MVP, not a fully hardened public service. It uses in-memory matchmaking, so active sessions and waiting users are cleared when the server restarts, and it is intended for a single server instance. The basic report counter is not a complete moderation system. Before opening it to the public, add:
- Persistent, privacy-conscious abuse reporting and human moderation.
- Strong rate limits, bot protection, IP/session abuse controls, and operational monitoring.
- Clear privacy policy, terms, safety guidance, and a process for responding to reports.
- A reliable age-assurance approach appropriate to the laws and audience in the regions served.
- Production-grade matching and multi-instance coordination (e.g. Redis).
- Review of data retention, logging, and applicable Indian and other privacy/intermediary laws.

No account is required. The gender and match preference are session-only selections and are not stored in a database. The server does not expose participants' names to each other.
