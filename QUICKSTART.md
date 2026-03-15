# Quick Start - Deploy in 3 Steps!

## Easiest Method: GitHub → Vercel (5 minutes)

### Step 1: Push to GitHub
```bash
cd /app
git init
git add .
git commit -m "Initial commit - Loyalty platform"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Go to https://vercel.com and sign in
2. Click "New Project"
3. Import your GitHub repository
4. **IMPORTANT**: Add environment variable before deploying:
   - Name: `REACT_APP_BACKEND_URL`
   - Value: `https://points-pro.preview.emergentagent.com`
5. Click "Deploy"

### Step 3: Test Your App
Visit your Vercel URL (e.g., `https://loyalty-platform.vercel.app`)

**Login as Platform Admin:**
- URL: `your-url/admin/login`
- Email: `admin@loyaltyapp.com`
- Password: `admin123`

## That's it! Your app is live! 🎉

---

## Alternative: Quick Deploy Script

```bash
cd /app
./deploy.sh
```

Choose Vercel (option 1) and follow the prompts.

---

## What Happens Next?

✅ **Frontend**: Deployed on Vercel/Netlify (FREE)  
✅ **Backend**: Running on Emergent (already working)  
✅ **Database**: MongoDB on Emergent (already working)  
✅ **No code changes needed**: Everything connects automatically!

---

## Why This Works

The backend APIs are hosted on Emergent and working perfectly. By deploying the frontend to Vercel/Netlify, you bypass the Emergent platform's JavaScript event blocking issue while keeping all your data and APIs on Emergent.

**Best of both worlds**: Free frontend hosting + working Emergent backend!

---

## Need Help?

Check the detailed guide: `DEPLOYMENT_GUIDE.md`
