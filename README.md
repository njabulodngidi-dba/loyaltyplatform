# Loyalty Points Management System

## 🎯 Project Overview
A multi-tenant loyalty points management system for service-based businesses (car washes, spas, salons, nail bars).

## ✅ Status
- **Backend**: 100% Functional on Emergent
- **Frontend**: Built & ready (deploy externally due to Emergent platform issue)

## 🚀 Quick Start

### Backend (Already Running)
- **URL**: https://points-pro.preview.emergentagent.com/api
- **Status**: All APIs working
- **No setup needed**: Backend is live on Emergent

### Frontend Deployment
**Choose one option:**

#### Option 1: Quick Deploy Script
```bash
cd /app
chmod +x deploy.sh
./deploy.sh
```

#### Option 2: Manual Deployment
See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for detailed instructions.

#### Option 3: GitHub + Vercel/Netlify
1. Push code to GitHub
2. Connect repository to Vercel or Netlify
3. Set environment variable: `REACT_APP_BACKEND_URL=https://points-pro.preview.emergentagent.com`
4. Deploy automatically

## 🔑 Test Credentials

### Platform Admin
- Email: `admin@loyaltyapp.com`
- Password: `admin123`
- Access: Company management, system stats

### Company Admin (AutoCarWash)
- Email: `manager@autocarwash.com`
- Password: `manager123`
- Access: Customer management, visit recording

### Customer
- Email: `john@example.com`
- Password: `customer123`
- Access: Loyalty card, visit history, rewards

## 🏗️ Architecture

### Backend (FastAPI + MongoDB)
- Multi-tenant with CompanyID isolation
- JWT authentication
- RESTful API design
- CORS enabled

### Frontend (React 18)
- Modern UI with shadcn/ui
- Responsive design
- Role-based routing
- White-label theming per company

## 📋 Features

### Platform Admin
- ✅ Company onboarding
- ✅ Loyalty rules configuration
- ✅ System statistics
- ✅ Company management

### Company Admin
- ✅ Customer management
- ✅ Visit recording (manual)
- ✅ QR code generation
- ✅ Rewards tracking
- ✅ Loyalty settings
- ⏳ QR scanner (ready, needs event fix)

### Customer
- ✅ Digital loyalty card
- ✅ Visit history
- ✅ Rewards earned
- ✅ Progress tracking
- ✅ Birthday rewards

## 🧪 Testing Backend APIs

### Login
```bash
curl -X POST "https://points-pro.preview.emergentagent.com/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@loyaltyapp.com","password":"admin123"}'
```

### Create Company
```bash
curl -X POST "https://points-pro.preview.emergentagent.com/api/admin/companies" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "MySpa",
    "subdomain": "myspa",
    "primary_color": "#7C3AED",
    "secondary_color": "#A78BFA",
    "loyalty_rule": {
      "visits_required": 5,
      "reward_type": "free_service"
    }
  }'
```

More examples in [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

## 📁 Project Structure
```
/app/
├── backend/
│   ├── server.py          # Main API application
│   ├── requirements.txt   # Python dependencies
│   └── .env              # Environment variables
├── frontend/
│   ├── src/
│   │   ├── pages/        # Page components
│   │   ├── contexts/     # React contexts
│   │   └── components/   # UI components
│   ├── public/
│   ├── package.json
│   ├── vercel.json       # Vercel config
│   └── netlify.toml      # Netlify config
├── deploy.sh             # Quick deploy script
└── DEPLOYMENT_GUIDE.md   # Detailed deployment guide
```

## 💰 Cost Comparison

| Platform | Monthly Cost |
|----------|-------------|
| Emergent Native | ~$50 (50 credits) |
| Vercel Free Tier | $0 |
| Netlify Free Tier | $0 |

**Recommendation**: Deploy frontend to Vercel/Netlify (free), keep backend on Emergent.

## 🐛 Known Issues

### Emergent Platform Event Blocking
- **Issue**: `emergent-main.js` blocks JavaScript events
- **Impact**: Frontend buttons/forms don't work on Emergent
- **Solution**: Deploy frontend externally (this guide)
- **Status**: Reported to Emergent support

## 📞 Support

- **Deployment Issues**: See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- **API Testing**: Use curl examples above or Postman
- **Emergent Platform**: support@emergent.sh

## 🎉 Next Steps After Deployment

1. ✅ Deploy frontend to Vercel/Netlify
2. ✅ Test login with provided credentials
3. ✅ Create your first company
4. ✅ Add customers and record visits
5. ⏳ Implement QR scanner (once Emergent fixes event issue)
6. ⏳ Add email/SMS notifications

---

**Built with ❤️ | Backend powered by Emergent | Frontend ready for Vercel/Netlify**