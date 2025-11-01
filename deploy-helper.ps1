#!/usr/bin/env pwsh
# Quick deployment helper script for Windows PowerShell

Write-Host "`n=== Festly Backend Deployment Helper ===" -ForegroundColor Cyan
Write-Host "This script will help you deploy your backend to Render.com`n" -ForegroundColor Cyan

# Check if in backend directory
if (-not (Test-Path "package.json")) {
    Write-Host "Error: Please run this script from the backend directory" -ForegroundColor Red
    exit 1
}

Write-Host "[1/5] Checking Git status..." -ForegroundColor Yellow
if (-not (Test-Path ".git")) {
    Write-Host "Git not initialized. Initializing..." -ForegroundColor Yellow
    git init
    git add .
    git commit -m "Initial backend commit for deployment"
} else {
    Write-Host "Git already initialized" -ForegroundColor Green
}

Write-Host "`n[2/5] Checking for uncommitted changes..." -ForegroundColor Yellow
$status = git status --porcelain
if ($status) {
    Write-Host "Uncommitted changes found. Committing..." -ForegroundColor Yellow
    git add .
    git commit -m "Update backend for deployment"
} else {
    Write-Host "No uncommitted changes" -ForegroundColor Green
}

Write-Host "`n[3/5] Next steps:" -ForegroundColor Cyan
Write-Host "  1. Create a GitHub repository: https://github.com/new" -ForegroundColor White
Write-Host "     Repository name: festly-backend" -ForegroundColor White
Write-Host "     Make it PUBLIC (required for Render free tier)" -ForegroundColor Yellow
Write-Host "`n  2. Push your code to GitHub:" -ForegroundColor White
Write-Host "     git remote add origin https://github.com/YOUR_USERNAME/festly-backend.git" -ForegroundColor Gray
Write-Host "     git branch -M main" -ForegroundColor Gray
Write-Host "     git push -u origin main" -ForegroundColor Gray

Write-Host "`n[4/5] Deploy database on Railway:" -ForegroundColor Cyan
Write-Host "  1. Go to: https://railway.app/" -ForegroundColor White
Write-Host "  2. Sign in with GitHub" -ForegroundColor White
Write-Host "  3. New Project → Provision MySQL" -ForegroundColor White
Write-Host "  4. Copy connection details (you'll need them next)" -ForegroundColor Yellow

Write-Host "`n[5/5] Deploy backend on Render:" -ForegroundColor Cyan
Write-Host "  1. Go to: https://render.com/" -ForegroundColor White
Write-Host "  2. Sign in with GitHub" -ForegroundColor White
Write-Host "  3. New + → Web Service → Select 'festly-backend' repo" -ForegroundColor White
Write-Host "  4. Configuration:" -ForegroundColor White
Write-Host "     - Name: festly-backend" -ForegroundColor Gray
Write-Host "     - Build Command: npm install" -ForegroundColor Gray
Write-Host "     - Start Command: npm start" -ForegroundColor Gray
Write-Host "     - Instance Type: Free" -ForegroundColor Gray
Write-Host "  5. Add Environment Variables (from Railway):" -ForegroundColor Yellow
Write-Host "     - DB_HOST=<from-railway>" -ForegroundColor Gray
Write-Host "     - DB_PORT=3306" -ForegroundColor Gray
Write-Host "     - DB_USER=<from-railway>" -ForegroundColor Gray
Write-Host "     - DB_PASSWORD=<from-railway>" -ForegroundColor Gray
Write-Host "     - DB_NAME=festy_db" -ForegroundColor Gray
Write-Host "     - JWT_SECRET=<generate-random-string>" -ForegroundColor Gray
Write-Host "     - NODE_ENV=production" -ForegroundColor Gray
Write-Host "  6. Click 'Create Web Service' and wait for deployment" -ForegroundColor White

Write-Host "`n=== Once Deployed ===" -ForegroundColor Green
Write-Host "Your backend URL will be: https://festly-backend.onrender.com" -ForegroundColor White
Write-Host "`nUpdate frontend/.env with:" -ForegroundColor Yellow
Write-Host "VITE_API_BASE_URL=https://festly-backend.onrender.com`n" -ForegroundColor Gray

Write-Host "Then rebuild and redeploy frontend:" -ForegroundColor Yellow
Write-Host "cd ../frontend" -ForegroundColor Gray
Write-Host "npm run build" -ForegroundColor Gray
Write-Host "cd .." -ForegroundColor Gray
Write-Host "firebase deploy --only hosting`n" -ForegroundColor Gray

Write-Host "=== Deployment Guide ===" -ForegroundColor Cyan
Write-Host "Full guide available in: BACKEND_DEPLOYMENT_GUIDE.md`n" -ForegroundColor White
