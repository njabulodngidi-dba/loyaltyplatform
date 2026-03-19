# Deployment Checklist - Follow Step by Step

Print this out or keep it on your screen!

---

## ☐ PART 1: GITHUB (10 minutes)

### ☐ Step 1: Create Repository
- [ ] Go to https://github.com
- [ ] Click green "New" button
- [ ] Name it: `loyalty-platform`
- [ ] Choose "Public"
- [ ] DON'T check "Add README"
- [ ] Click "Create repository"
- [ ] **COPY the repository URL** (looks like: https://github.com/YOUR-USERNAME/loyalty-platform.git)

### ☐ Step 2: Upload Your Code
Open terminal and run these commands **ONE AT A TIME**:

```bash
# 1. Go to project folder
cd /app
```
- [ ] Command completed ✓

```bash
# 2. Set your Git name (CHANGE "Your Name" to your actual name!)
git config --global user.name "Your Name"
```
- [ ] Command completed ✓

```bash
# 3. Set your Git email (CHANGE to your actual email!)
git config --global user.email "your-email@example.com"
```
- [ ] Command completed ✓

```bash
# 4. Initialize Git
git init
```
- [ ] Command completed ✓

```bash
# 5. Add all files
git add .
```
- [ ] Command completed ✓

```bash
# 6. Create first commit
git commit -m "Initial commit - Loyalty platform"
```
- [ ] Command completed ✓

```bash
# 7. Connect to GitHub (REPLACE YOUR-USERNAME with your actual GitHub username!)
git remote add origin https://github.com/YOUR-USERNAME/loyalty-platform.git
```
- [ ] Command completed ✓

```bash
# 8. Upload to GitHub
git branch -M main
git push -u origin main
```
- [ ] Command completed ✓

### ☐ Step 3: Verify
- [ ] Go back to GitHub in your browser
- [ ] Refresh the page
- [ ] You should see folders: backend/, frontend/, README.md
- [ ] **SUCCESS!** Move to Part 2

---

## ☐ PART 2: VERCEL (5 minutes)

### ☐ Step 4: Create Vercel Account
- [ ] Go to https://vercel.com
- [ ] Click "Sign Up"
- [ ] Click "Continue with GitHub"
- [ ] Authorize Vercel

### ☐ Step 5: Import Project
- [ ] On Vercel dashboard, click "Add New..." (top right)
- [ ] Click "Project"
- [ ] Find "loyalty-platform" in the list
- [ ] Click "Import"

### ☐ Step 6: Configure Project
- [ ] Root Directory: Click "Edit" → Type `frontend` → Click "Continue"
- [ ] Build Command: Should say `yarn build` ✓
- [ ] Output Directory: Should say `build` ✓

### ☐ Step 7: Add Environment Variable (CRITICAL!)
- [ ] Click "Environment Variables"
- [ ] Click "Add"
- [ ] Name: `REACT_APP_BACKEND_URL`
- [ ] Value: `https://points-pro.preview.emergentagent.com`
- [ ] Click "Add"

### ☐ Step 8: Deploy
- [ ] Click the big blue "Deploy" button
- [ ] Wait 2-3 minutes (get coffee! ☕)
- [ ] See confetti animation = SUCCESS! 🎉

### ☐ Step 9: Get Your URL
- [ ] Copy your app URL (looks like: https://loyalty-platform-xxx.vercel.app)
- [ ] **WRITE IT DOWN:** _________________________________

---

## ☐ PART 3: TEST (5 minutes)

### ☐ Test Admin Login
- [ ] Go to: `YOUR-URL/admin/login`
- [ ] Email: `admin@loyaltyapp.com`
- [ ] Password: `admin123`
- [ ] Click "Sign In"
- [ ] **See dashboard?** ✅ WORKING!

### ☐ Test Company Login  
- [ ] Go to: `YOUR-URL/company/login`
- [ ] Email: `manager@autocarwash.com`
- [ ] Password: `manager123`
- [ ] Click "Sign In"
- [ ] **See dashboard?** ✅ WORKING!

### ☐ Test Customer Login
- [ ] Go to: `YOUR-URL/login`
- [ ] Email: `john@example.com`
- [ ] Password: `customer123`
- [ ] Click "Sign In"
- [ ] **See loyalty card?** ✅ WORKING!

---

## 🎉 DONE!

### Your Live App:
**URL:** _________________________________

### Share With Others:
You can share this URL with anyone - it's live on the internet!

### Cost:
**$0/month** - Completely free!

---

## 🆘 If Something Goes Wrong

### Can't push to GitHub?
**Error: "Authentication failed"**

Use GitHub Desktop instead (easier):
1. Download: https://desktop.github.com
2. Install and sign in
3. File → Add Local Repository → Select `/app`
4. Click "Publish repository"
5. DONE!

### Vercel build fails?
Check:
- [ ] Root directory is set to `frontend`
- [ ] Environment variable is added correctly
- [ ] Click "Redeploy" button

### Login doesn't work on Vercel?
- [ ] Go to Vercel → Your Project → Settings → Environment Variables
- [ ] Make sure `REACT_APP_BACKEND_URL` exists
- [ ] Value should be: `https://points-pro.preview.emergentagent.com`
- [ ] If missing, add it and click "Redeploy"

---

## 📱 Save These Links

- **Your Vercel Dashboard**: https://vercel.com/dashboard
- **Your GitHub Repository**: https://github.com/YOUR-USERNAME/loyalty-platform
- **Your Live App**: (write it above!)
- **Full Guide**: `/app/BEGINNER_DEPLOYMENT_GUIDE.md`

---

**Print this checklist and tick boxes as you go!** ✓
