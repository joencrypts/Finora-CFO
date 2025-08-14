#!/bin/bash

# Virtual CFO Dashboard Deployment Script
# This script helps you deploy the project to GitHub and Vercel

echo "🚀 Virtual CFO Dashboard Deployment Script"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if git is installed
if ! command -v git &> /dev/null; then
    print_error "Git is not installed. Please install Git first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_warning "Node.js is not installed. Some features may not work."
fi

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    print_warning "Vercel CLI is not installed. Install with: npm i -g vercel"
fi

print_status "Starting deployment process..."

# Initialize git repository if not already done
if [ ! -d ".git" ]; then
    print_status "Initializing Git repository..."
    git init
    print_success "Git repository initialized"
else
    print_status "Git repository already exists"
fi

# Add all files to git
print_status "Adding files to Git..."
git add .
print_success "Files added to Git"

# Check if there are changes to commit
if git diff --cached --quiet; then
    print_warning "No changes to commit"
else
    # Commit changes
    print_status "Committing changes..."
    git commit -m "Initial commit: Virtual CFO Dashboard with AI integration"
    print_success "Changes committed"
fi

# Check if remote origin exists
if ! git remote get-url origin &> /dev/null; then
    print_status "No remote origin found. You'll need to add your GitHub repository URL."
    print_status "Example: git remote add origin https://github.com/yourusername/virtual-cfo-dashboard.git"
    print_status "Then run: git push -u origin main"
else
    print_status "Remote origin found. Pushing to GitHub..."
    git push -u origin main
    print_success "Code pushed to GitHub"
fi

# Create .env.example file
print_status "Creating environment variables example file..."
cat > .env.example << EOF
# Virtual CFO Dashboard Environment Variables
# Copy this file to .env and fill in your values

# Google Gemini AI API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Optional: Custom API endpoints
GEMINI_API_ENDPOINT=https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent

# Optional: Business profile JSON URL
BUSINESS_PROFILE_URL=https://yourwebsite.com/business-profile.json
EOF
print_success ".env.example created"

# Create deployment instructions
print_status "Creating deployment instructions..."
cat > DEPLOYMENT.md << EOF
# 🚀 Deployment Instructions

## Quick Deploy to Vercel

1. **Push to GitHub** (if not done already):
   \`\`\`bash
   git push -u origin main
   \`\`\`

2. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect the static site configuration

3. **Configure Environment Variables**:
   - In Vercel dashboard → Settings → Environment Variables
   - Add: \`GEMINI_API_KEY\` = your Google Gemini API key

4. **Deploy**:
   - Click "Deploy"
   - Your site will be live at \`https://your-project.vercel.app\`

## Manual Vercel Deployment

\`\`\`bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow the prompts
\`\`\`

## Environment Variables

Set these in Vercel dashboard:

- \`GEMINI_API_KEY\`: Your Google Gemini AI API key
- \`BUSINESS_PROFILE_URL\`: (Optional) Default business profile JSON URL

## Post-Deployment Checklist

- [ ] Test all features on live site
- [ ] Verify AI functionality works
- [ ] Check external JSON loading
- [ ] Test responsive design
- [ ] Validate form submissions
- [ ] Review security headers

## Troubleshooting

- **API Errors**: Check Gemini API key in environment variables
- **CORS Issues**: Ensure external JSON URLs have proper CORS headers
- **404 Errors**: Check \`vercel.json\` routing configuration
- **Performance**: Verify static assets are being cached properly
EOF
print_success "DEPLOYMENT.md created"

# Create GitHub Actions workflow for automatic deployment
print_status "Creating GitHub Actions workflow..."
mkdir -p .github/workflows
cat > .github/workflows/deploy.yml << EOF
name: Deploy to Vercel

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm install
      
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v25
      with:
        vercel-token: \${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: \${{ secrets.ORG_ID }}
        vercel-project-id: \${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'
EOF
print_success "GitHub Actions workflow created"

# Create a simple test script
print_status "Creating test script..."
cat > test-local.sh << 'EOF'
#!/bin/bash

echo "🧪 Testing Virtual CFO Dashboard locally..."

# Check if http-server is installed
if ! command -v npx &> /dev/null; then
    echo "❌ Node.js/npx not found. Please install Node.js first."
    exit 1
fi

# Start local server
echo "🌐 Starting local server on http://localhost:3000"
echo "📱 Open your browser and navigate to: http://localhost:3000"
echo "⏹️  Press Ctrl+C to stop the server"
echo ""

npx http-server . -p 3000 -o
EOF

chmod +x test-local.sh
print_success "Test script created"

# Final instructions
echo ""
echo "🎉 Deployment setup complete!"
echo "=============================="
echo ""
print_success "Next steps:"
echo "1. Create a GitHub repository at https://github.com/yourusername/virtual-cfo-dashboard"
echo "2. Add the remote: git remote add origin https://github.com/yourusername/virtual-cfo-dashboard.git"
echo "3. Push to GitHub: git push -u origin main"
echo "4. Deploy to Vercel:"
echo "   - Go to vercel.com"
echo "   - Import your GitHub repository"
echo "   - Add GEMINI_API_KEY environment variable"
echo "   - Deploy!"
echo ""
print_status "Files created:"
echo "- .env.example (environment variables template)"
echo "- DEPLOYMENT.md (detailed deployment instructions)"
echo "- .github/workflows/deploy.yml (GitHub Actions workflow)"
echo "- test-local.sh (local testing script)"
echo ""
print_warning "Remember to:"
echo "- Never commit your actual API keys"
echo "- Test locally before deploying"
echo "- Configure CORS for external JSON URLs"
echo ""
print_success "Happy deploying! 🚀"
