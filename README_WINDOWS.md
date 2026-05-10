# Baadfaad — MySQL Setup Guide (Windows)

## STEP 1 — Create database in MySQL Workbench

Open MySQL Workbench → connect → run this query:

```sql
CREATE DATABASE baadfaad;
```

Click the lightning bolt ⚡ to execute. Done.

---

## STEP 2 — Your .env is already filled in

`backend/.env` already has your credentials:
```
DATABASE_URL="mysql://root:sql@1@localhost:3306/baadfaad"
```
No changes needed.

---

## STEP 3 — Backend (Terminal 1 in VS Code)

Open VS Code in the `baadfaad/` folder, then open terminal (`Ctrl+backtick`):

```powershell
cd backend
npm install
npx prisma migrate dev --name init
node prisma/seed.js
npm run dev
```

You should see:
```
Baadfaad API running on port 5000
```

---

## STEP 4 — Frontend (Terminal 2 in VS Code)

Press `+` to open a new terminal:

```powershell
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open browser: **http://localhost:5173**

---

## Demo Login

| Email                  | Password |
|------------------------|----------|
| siwani@baadfaad.demo   | demo1234 |
| gaurab@baadfaad.demo   | demo1234 |
| sneha@baadfaad.demo    | demo1234 |

---

## Common Errors

| Error | Fix |
|-------|-----|
| `Access denied for user 'root'` | Wrong password — check .env |
| `Unknown database 'baadfaad'` | Run `CREATE DATABASE baadfaad;` in Workbench |
| `Cannot find module 'mysql2'` | Run `npm install` again |
| `Port 5000 in use` | Change `PORT=5001` in backend/.env |
| `prisma migrate failed` | Make sure DB exists and password is correct |
