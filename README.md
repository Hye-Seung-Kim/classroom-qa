# ClassRoom — Anonymous Q&A + Live Chat

Real-time multi-user classroom app built with Node.js + Socket.io.

## Public URL

https://classroom-qa-production.up.railway.app/


## Features
- 🎒 **Student Mode** — Anonymous questions, upvoting, live chat, voice note-taking
- 🎓 **Professor Mode** — Answer questions, broadcast to chat, monitor discussion
- 🔴 **Voice Notes** — Auto speech-to-text via Web Speech API (Chrome recommended)
- ⚡ **Real-time** — All users see questions/answers/chat instantly via WebSocket
- 💾 **No database** — State lives in memory (resets on server restart)

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Open in browser
# → http://localhost:3000
#
# Open multiple tabs / share with classmates on same network:
# → http://<your-ip>:3000
```

## Find your IP (to share with classmates)

**Mac/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Windows:**
```bash
ipconfig
```

Share the IP like: `http://192.168.x.x:3000`

## Dev mode (auto-restart on file changes)
```bash
npm run dev
```
*(requires nodemon: `npm install -g nodemon`)*

## Tech Stack
- **Backend**: Node.js + Express + Socket.io
- **Frontend**: Vanilla HTML/CSS/JS (no framework)
- **Real-time**: WebSocket via Socket.io
- **Voice**: Web Speech API (Chrome/Edge only)
- **Storage**: In-memory (no DB needed)

## Notes
- Voice note-taking requires microphone permission in browser
- Web Speech API works best in Chrome or Edge
- Multiple users on the same WiFi network can all connect to the server
