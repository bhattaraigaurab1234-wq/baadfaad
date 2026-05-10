Write-Host "Setting up Baadfaad v2..." -ForegroundColor Cyan

# Backend
Set-Location $PSScriptRoot\backend
Write-Host "Installing backend..." -ForegroundColor Yellow
npm install
Write-Host "Resetting DB and running migrations..." -ForegroundColor Yellow
npx prisma migrate reset --force
Write-Host "Seeding demo data..." -ForegroundColor Yellow
node prisma/seed.js

# Frontend
Set-Location $PSScriptRoot\frontend
Write-Host "Installing frontend..." -ForegroundColor Yellow
npm install
if (-not (Test-Path ".env")) { Copy-Item ".env.example" ".env" }

Write-Host ""
Write-Host "Setup complete!" -ForegroundColor Green
Write-Host "Run 'node server.js' in backend folder" -ForegroundColor Cyan
Write-Host "Run 'npm run dev' in frontend folder" -ForegroundColor Cyan
