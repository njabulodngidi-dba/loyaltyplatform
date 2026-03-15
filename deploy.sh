#!/bin/bash

# Loyalty Platform - Quick Deploy Script

echo "================================"
echo "Loyalty Platform Quick Deploy"
echo "================================"
echo ""

cd /app/frontend

echo "Choose your deployment platform:"
echo "1) Vercel (Recommended)"
echo "2) Netlify"
echo "3) Exit"
read -p "Enter choice (1-3): " choice

case $choice in
  1)
    echo ""
    echo "🚀 Deploying to Vercel..."
    echo ""
    
    # Check if vercel CLI is installed
    if ! command -v vercel &> /dev/null; then
      echo "Installing Vercel CLI..."
      npm install -g vercel
    fi
    
    echo "Setting up production environment..."
    export REACT_APP_BACKEND_URL=https://points-pro.preview.emergentagent.com
    
    echo ""
    echo "Running deployment..."
    vercel --prod
    
    echo ""
    echo "✅ Deployment complete!"
    echo "📝 Don't forget to set REACT_APP_BACKEND_URL in Vercel dashboard"
    echo "   Value: https://points-pro.preview.emergentagent.com"
    ;;
    
  2)
    echo ""
    echo "🚀 Deploying to Netlify..."
    echo ""
    
    # Check if netlify CLI is installed
    if ! command -v netlify &> /dev/null; then
      echo "Installing Netlify CLI..."
      npm install -g netlify-cli
    fi
    
    echo "Setting up production environment..."
    export REACT_APP_BACKEND_URL=https://points-pro.preview.emergentagent.com
    
    echo ""
    echo "Building project..."
    yarn build
    
    echo ""
    echo "Running deployment..."
    netlify deploy --prod
    
    echo ""
    echo "✅ Deployment complete!"
    echo "📝 Don't forget to set REACT_APP_BACKEND_URL in Netlify dashboard"
    echo "   Value: https://points-pro.preview.emergentagent.com"
    ;;
    
  3)
    echo "Exiting..."
    exit 0
    ;;
    
  *)
    echo "Invalid choice. Exiting..."
    exit 1
    ;;
esac

echo ""
echo "================================"
echo "Test your deployment with:"
echo "================================"
echo "Platform Admin: YOUR_URL/admin/login"
echo "  Email: admin@loyaltyapp.com"
echo "  Pass: admin123"
echo ""
echo "Company Admin: YOUR_URL/company/login"
echo "  Email: manager@autocarwash.com"
echo "  Pass: manager123"
echo ""
echo "Customer: YOUR_URL/login"
echo "  Email: john@example.com"
echo "  Pass: customer123"
echo "================================"