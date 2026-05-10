# Baadfaad 🤝 v2

> Split smarter. Settle faster. Built for Nepal.

## What's new in v2
- 🎨 Professional dark UI with glassmorphism
- 👨👩 Gender-based avatars (male/female)
- 📸 Custom avatar photo upload
- 💬 Group chat feature
- 🔐 Forgot password / reset password
- 🔔 Smart notifications (split amounts per user)
- 🚀 Port 8080 (works without firewall issues)

## Quick Start

```powershell
# Terminal 1 — Backend
cd backend
npm install
npx prisma migrate reset --force
node prisma/seed.js
node server.js

# Terminal 2 — Frontend
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open: http://localhost:5173

## Demo Credentials
| Email | Password | Gender |
|-------|----------|--------|
| siwani@baadfaad.demo | demo1234 | Female |
| gaurab@baadfaad.demo | demo1234 | Male |
| sneha@baadfaad.demo  | demo1234 | Female |

## Share with anyone
See README_SHARE.md for ngrok / VS Code port forwarding / Render.com deploy.
