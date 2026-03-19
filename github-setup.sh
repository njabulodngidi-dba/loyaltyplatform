#!/bin/bash

# Simple GitHub Setup Helper for Complete Beginners
# This script will guide you step-by-step

echo "╔════════════════════════════════════════════════════════╗"
echo "║    GitHub Setup Helper for Complete Beginners         ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Check if we're in the right directory
if [ ! -d "/app/frontend" ]; then
    echo "❌ Error: Please run this from /app directory"
    echo "Run: cd /app && ./github-setup.sh"
    exit 1
fi

cd /app

echo "Let's get your GitHub information first..."
echo ""

# Get user information
read -p "What is your GitHub username? " github_username
read -p "What is your email? " github_email
read -p "What is your name? " github_name

echo ""
echo "Great! Here's what you entered:"
echo "  Username: $github_username"
echo "  Email: $github_email"
echo "  Name: $github_name"
echo ""
read -p "Is this correct? (yes/no) " confirm

if [ "$confirm" != "yes" ]; then
    echo "No problem! Run the script again: ./github-setup.sh"
    exit 0
fi

echo ""
echo "═══════════════════════════════════════════════════════"
echo "Step 1: Configuring Git..."
echo "═══════════════════════════════════════════════════════"

git config --global user.email "$github_email"
git config --global user.name "$github_name"

echo "✅ Git configured!"
echo ""

echo "═══════════════════════════════════════════════════════"
echo "Step 2: Initializing Git repository..."
echo "═══════════════════════════════════════════════════════"

if [ -d ".git" ]; then
    echo "ℹ️  Git already initialized, skipping..."
else
    git init
    echo "✅ Git initialized!"
fi

echo ""
echo "═══════════════════════════════════════════════════════"
echo "Step 3: Adding all files..."
echo "═══════════════════════════════════════════════════════"

git add .
echo "✅ All files added!"

echo ""
echo "═══════════════════════════════════════════════════════"
echo "Step 4: Creating first commit..."
echo "═══════════════════════════════════════════════════════"

git commit -m "Initial commit - Loyalty platform ready to deploy"
echo "✅ First commit created!"

echo ""
echo "═══════════════════════════════════════════════════════"
echo "Step 5: Setting up GitHub remote..."
echo "═══════════════════════════════════════════════════════"

repo_url="https://github.com/$github_username/loyalty-platform.git"

# Remove existing remote if it exists
git remote remove origin 2>/dev/null

git remote add origin $repo_url
echo "✅ Remote added!"

echo ""
echo "═══════════════════════════════════════════════════════"
echo "Step 6: Pushing to GitHub..."
echo "═══════════════════════════════════════════════════════"
echo ""
echo "⚠️  IMPORTANT: GitHub will ask for your password."
echo "   You must use a Personal Access Token, not your password!"
echo ""
echo "If you don't have a token yet:"
echo "1. Go to: https://github.com/settings/tokens"
echo "2. Click 'Generate new token (classic)'"
echo "3. Give it a name: 'Loyalty Platform'"
echo "4. Check the 'repo' checkbox"
echo "5. Click 'Generate token'"
echo "6. COPY the token (you won't see it again!)"
echo "7. Paste it when asked for password below"
echo ""
read -p "Press ENTER when you're ready to push to GitHub..."

git branch -M main
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║               🎉 SUCCESS! 🎉                          ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo ""
    echo "Your code is now on GitHub!"
    echo ""
    echo "📍 Your repository: https://github.com/$github_username/loyalty-platform"
    echo ""
    echo "═══════════════════════════════════════════════════════"
    echo "NEXT STEPS:"
    echo "═══════════════════════════════════════════════════════"
    echo ""
    echo "1. Open your web browser"
    echo "2. Go to: https://vercel.com"
    echo "3. Sign in with GitHub"
    echo "4. Click 'Add New' → 'Project'"
    echo "5. Import 'loyalty-platform'"
    echo "6. Set Root Directory to: frontend"
    echo "7. Add Environment Variable:"
    echo "   Name: REACT_APP_BACKEND_URL"
    echo "   Value: https://points-pro.preview.emergentagent.com"
    echo "8. Click 'Deploy'"
    echo ""
    echo "📖 Full guide: /app/BEGINNER_DEPLOYMENT_GUIDE.md"
    echo "✓ Checklist: /app/DEPLOYMENT_CHECKLIST.md"
    echo ""
else
    echo ""
    echo "╔════════════════════════════════════════════════════════╗"
    echo "║              ⚠️  PUSH FAILED ⚠️                       ║"
    echo "╚════════════════════════════════════════════════════════╝"
    echo ""
    echo "Common reasons:"
    echo "1. You used your password instead of Personal Access Token"
    echo "2. The repository doesn't exist on GitHub yet"
    echo "3. The repository name is different"
    echo ""
    echo "EASY FIX: Use GitHub Desktop instead!"
    echo "1. Download: https://desktop.github.com"
    echo "2. Sign in"
    echo "3. File → Add Local Repository → /app"
    echo "4. Click 'Publish repository'"
    echo ""
    echo "Then follow the Vercel steps in the guide."
fi
