# How to Share Baadfaad with Anyone

## Option 1 — ngrok (easiest, instant public URL)

### Install ngrok
Download from https://ngrok.com/download and install.

### Expose backend
```powershell
ngrok http 8080
```
You get a URL like: `https://abc123.ngrok.io`

### Update frontend/.env
```
VITE_API_URL=https://abc123.ngrok.io
VITE_DEMO_MODE=true
```
Restart frontend: `npm run dev`

### Expose frontend too
Open another terminal:
```powershell
ngrok http 5173
```
Share that URL with anyone — they can open it on any device!

---

## Option 2 — VS Code Port Forwarding (built-in)

1. In VS Code click **PORTS** tab
2. Click **Forward a Port** → type `8080` → Enter
3. Click **Forward a Port** → type `5173` → Enter
4. Right-click port 5173 → **Set Port Visibility** → **Public**
5. Copy the URL and share!

---

## Option 3 — Deploy to Render.com (permanent)

1. Push code to GitHub
2. Go to render.com → New Web Service
3. Connect your GitHub repo
4. Backend: Build = `npm install`, Start = `node server.js`
5. Frontend: Build = `npm run build`, Publish = `dist/`
6. Add environment variables from .env
7. Done — permanent shareable URL!
