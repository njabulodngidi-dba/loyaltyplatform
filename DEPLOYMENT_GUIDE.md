# Loyalty Platform - External Deployment Guide

## Overview
Your backend APIs are running perfectly on Emergent. This guide helps you deploy the frontend to Vercel or Netlify (both free!) to bypass the Emergent platform's event handling issue.

## Backend (Already Working)
- **URL**: https://points-pro.preview.emergentagent.com/api
- **Status**: ✅ All APIs working perfectly
- **No changes needed**: Backend stays on Emergent

---

## Option 1: Deploy to Vercel (Recommended)

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Login to Vercel
```bash
vercel login
```

### Step 3: Deploy
```bash
cd /app/frontend
vercel
```

### Step 4: Follow Prompts
- **Set up and deploy?** → Yes
- **Which scope?** → Your personal account
- **Link to existing project?** → No
- **Project name?** → loyalty-platform (or your choice)
- **Directory?** → Press Enter (use current)
- **Override settings?** → No

### Step 5: Set Environment Variable
After first deployment:
```bash
vercel env add REACT_APP_BACKEND_URL
```
When prompted, enter: `https://points-pro.preview.emergentagent.com`

Then redeploy:
```bash
vercel --prod
```

### Done! 
Your app will be live at: `https://loyalty-platform-xxx.vercel.app`

---

## Option 2: Deploy to Netlify

### Step 1: Install Netlify CLI
```bash
npm install -g netlify-cli
```

### Step 2: Login to Netlify
```bash
netlify login
```

### Step 3: Initialize and Deploy
```bash
cd /app/frontend
netlify init
```

### Step 4: Follow Prompts
- **Create & configure new site?** → Yes
- **Team?** → Your personal team
- **Site name?** → loyalty-platform (or your choice)
- **Build command?** → `yarn build`
- **Publish directory?** → `build`

### Step 5: Set Environment Variable
```bash
netlify env:set REACT_APP_BACKEND_URL https://points-pro.preview.emergentagent.com
```

### Step 6: Deploy
```bash
netlify deploy --prod
```

### Done!
Your app will be live at: `https://loyalty-platform.netlify.app`

---

## Using GitHub (Easiest Option!)

Both Vercel and Netlify offer **automatic deployments from GitHub**:

### Step 1: Push Code to GitHub
```bash
cd /app
git init
git add .
git commit -m "Loyalty platform initial commit"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### Step 2A: Deploy via Vercel Dashboard
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Add environment variable: `REACT_APP_BACKEND_URL` = `https://points-pro.preview.emergentagent.com`
5. Click "Deploy"

### Step 2B: Deploy via Netlify Dashboard
1. Go to [netlify.com](https://netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Connect to GitHub and select your repository
4. Build settings:
   - Build command: `yarn build`
   - Publish directory: `build`
5. Add environment variable: `REACT_APP_BACKEND_URL` = `https://points-pro.preview.emergentagent.com`
6. Click "Deploy site"

---

## Test Credentials

Once deployed, test with these credentials:

### Platform Admin
- URL: `https://your-app.vercel.app/admin/login`
- Email: `admin@loyaltyapp.com`
- Password: `admin123`

### Company Admin
- URL: `https://your-app.vercel.app/company/login`
- Email: `manager@autocarwash.com`
- Password: `manager123`

### Customer
- URL: `https://your-app.vercel.app/login`
- Email: `john@example.com`
- Password: `customer123`

---

## Troubleshooting

### Build Fails
- **Issue**: Dependencies error
- **Fix**: Run `cd /app/frontend && yarn install` locally first

### Login Not Working
- **Issue**: Backend URL not set
- **Fix**: Verify environment variable `REACT_APP_BACKEND_URL` is set correctly

### CORS Errors
- **Issue**: Backend rejecting requests
- **Fix**: Backend already configured for CORS - check browser console for actual error

---

## Cost Comparison

| Platform | Free Tier | Cost |
|----------|-----------|------|
| Emergent Native | 50 credits/month | ~$50/month |
| Vercel | 100GB bandwidth | **$0** (free tier) |
| Netlify | 100GB bandwidth | **$0** (free tier) |

**Recommendation**: Use Vercel or Netlify free tier and save money!

---

## Need Help?

1. **Vercel Support**: [vercel.com/support](https://vercel.com/support)
2. **Netlify Support**: [netlify.com/support](https://netlify.com/support)
3. **Deployment Issues**: Check build logs in your chosen platform's dashboard

Your backend will continue running on Emergent with zero changes needed!