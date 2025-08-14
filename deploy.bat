@echo off
echo 🚀 Virtual CFO Dashboard Deployment Script
echo ==========================================

REM Check if git is installed
git --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Git is not installed. Please install Git first.
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Node.js is not installed. Some features may not work.
)

echo [INFO] Starting deployment process...

REM Initialize git repository if not already done
if not exist ".git" (
    echo [INFO] Initializing Git repository...
    git init
    echo [SUCCESS] Git repository initialized
) else (
    echo [INFO] Git repository already exists
)

REM Add all files to git
echo [INFO] Adding files to Git...
git add .
echo [SUCCESS] Files added to Git

REM Check if there are changes to commit
git diff --cached --quiet
if errorlevel 1 (
    REM Commit changes
    echo [INFO] Committing changes...
    git commit -m "Initial commit: Virtual CFO Dashboard with AI integration"
    echo [SUCCESS] Changes committed
) else (
    echo [WARNING] No changes to commit
)

REM Check if remote origin exists
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo [INFO] No remote origin found. You'll need to add your GitHub repository URL.
    echo [INFO] Example: git remote add origin https://github.com/yourusername/virtual-cfo-dashboard.git
    echo [INFO] Then run: git push -u origin main
) else (
    echo [INFO] Remote origin found. Pushing to GitHub...
    git push -u origin main
    echo [SUCCESS] Code pushed to GitHub
)

echo.
echo 🎉 Deployment setup complete!
echo ==============================
echo.
echo [SUCCESS] Next steps:
echo 1. Create a GitHub repository at https://github.com/yourusername/virtual-cfo-dashboard
echo 2. Add the remote: git remote add origin https://github.com/yourusername/virtual-cfo-dashboard.git
echo 3. Push to GitHub: git push -u origin main
echo 4. Deploy to Vercel:
echo    - Go to vercel.com
echo    - Import your GitHub repository
echo    - Add GEMINI_API_KEY environment variable
echo    - Deploy!
echo.
echo [INFO] Files created:
echo - .env.example (environment variables template)
echo - DEPLOYMENT.md (detailed deployment instructions)
echo - .github/workflows/deploy.yml (GitHub Actions workflow)
echo - test-local.sh (local testing script)
echo.
echo [WARNING] Remember to:
echo - Never commit your actual API keys
echo - Test locally before deploying
echo - Configure CORS for external JSON URLs
echo.
echo [SUCCESS] Happy deploying! 🚀
pause
