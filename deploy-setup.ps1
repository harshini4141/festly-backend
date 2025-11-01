# Festly Backend - Quick Deploy Script
# Run this to set up git and prepare for deployment

Write-Host "🚀 Festly Backend Deployment Setup" -ForegroundColor Cyan
Write-Host "==================================`n" -ForegroundColor Cyan

# Check if in backend directory
if (-not (Test-Path ".\package.json")) {
    Write-Host "❌ Error: Please run this from the backend folder" -ForegroundColor Red
    Write-Host "   Run: cd backend" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Backend folder detected`n" -ForegroundColor Green

# Check if git is initialized
if (-not (Test-Path ".\.git")) {
    Write-Host "📦 Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✅ Git initialized`n" -ForegroundColor Green
} else {
    Write-Host "✅ Git already initialized`n" -ForegroundColor Green
}

# Check if node_modules exists
if (-not (Test-Path ".\node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host "✅ Dependencies installed`n" -ForegroundColor Green
} else {
    Write-Host "✅ Dependencies already installed`n" -ForegroundColor Green
}

# Stage files
Write-Host "📝 Staging files for commit..." -ForegroundColor Yellow
git add .
Write-Host "✅ Files staged`n" -ForegroundColor Green

# Check if there are changes to commit
$status = git status --porcelain
if ($status) {
    Write-Host "💾 Creating initial commit..." -ForegroundColor Yellow
    git commit -m "Initial backend setup - Festly API"
    Write-Host "✅ Commit created`n" -ForegroundColor Green
} else {
    Write-Host "ℹ️  No changes to commit`n" -ForegroundColor Blue
}

# Instructions
Write-Host "🎯 Next Steps:" -ForegroundColor Cyan
Write-Host "==================================`n" -ForegroundColor Cyan

Write-Host "1️⃣  Create GitHub Repository:" -ForegroundColor Yellow
Write-Host "   → Go to: https://github.com/new" -ForegroundColor White
Write-Host "   → Name: festly-backend" -ForegroundColor White
Write-Host "   → Make it Public" -ForegroundColor White
Write-Host "   → Don't initialize with README" -ForegroundColor White
Write-Host "   → Click 'Create repository'`n" -ForegroundColor White

Write-Host "2️⃣  Push to GitHub:" -ForegroundColor Yellow
Write-Host "   Copy and run these commands (replace YOUR_USERNAME):`n" -ForegroundColor White
Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/festly-backend.git" -ForegroundColor Green
Write-Host "   git branch -M main" -ForegroundColor Green
Write-Host "   git push -u origin main`n" -ForegroundColor Green

Write-Host "3️⃣  Deploy on Render.com:" -ForegroundColor Yellow
Write-Host "   → Go to: https://render.com" -ForegroundColor White
Write-Host "   → Sign up with GitHub" -ForegroundColor White
Write-Host "   → Click 'New +' → 'Web Service'" -ForegroundColor White
Write-Host "   → Select your 'festly-backend' repository" -ForegroundColor White
Write-Host "   → Configure:" -ForegroundColor White
Write-Host "     • Name: festly-api" -ForegroundColor Gray
Write-Host "     • Environment: Node" -ForegroundColor Gray
Write-Host "     • Build Command: npm install" -ForegroundColor Gray
Write-Host "     • Start Command: npm start" -ForegroundColor Gray
Write-Host "     • Plan: Free" -ForegroundColor Gray
Write-Host "   → Click 'Create Web Service'`n" -ForegroundColor White

Write-Host "4️⃣  Update Frontend:" -ForegroundColor Yellow
Write-Host "   After getting your Render URL, update frontend\.env:" -ForegroundColor White
Write-Host "   VITE_API_BASE_URL=https://your-render-url.onrender.com`n" -ForegroundColor Green

Write-Host "5️⃣  Redeploy Frontend:" -ForegroundColor Yellow
Write-Host "   cd ..\frontend" -ForegroundColor Green
Write-Host "   npm run build" -ForegroundColor Green
Write-Host "   cd .." -ForegroundColor Green
Write-Host "   firebase deploy --only hosting`n" -ForegroundColor Green

Write-Host "✅ Setup complete! Follow the steps above to deploy." -ForegroundColor Green
Write-Host "`n📚 For detailed instructions, see:" -ForegroundColor Cyan
Write-Host "   • BACKEND_CHECKLIST.md" -ForegroundColor White
Write-Host "   • BACKEND_DEPLOYMENT.md" -ForegroundColor White
Write-Host "   • BACKEND_COMPARISON.md`n" -ForegroundColor White

Write-Host "💡 Need help? Check the documentation or ask!" -ForegroundColor Yellow
