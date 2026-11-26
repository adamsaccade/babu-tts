# TikTok Live TTS

Reads comments from a TikTok LIVE aloud.

## Setup (VS Code terminal)
1. Install Node.js 18+ from https://nodejs.org
2. `npm install`
3. `npm start`
4. Open http://localhost:3000, type the TikTok username that is LIVE, click **Connect**.

Keep the browser tab open - it does the speaking.

## Notes
- Uses the unofficial `tiktok-live-connector` library; no login needed, but the account must be live.
- If it breaks after a TikTok update, run `npm update tiktok-live-connector`.
- Voices come from your browser/OS. Chrome or Edge have the most choice.
