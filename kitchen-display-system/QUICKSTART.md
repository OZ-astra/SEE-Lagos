# Quick Start Guide

Get your Kitchen Display System running in 5 minutes!

## Prerequisites Check

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Airtable API key ready
- [ ] n8n webhook URL ready

## Setup Steps

### 1. Install Dependencies (1 minute)

```bash
npm install
```

### 2. Configure Environment (1 minute)

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Your `.env` is already configured with:
```env
VITE_AIRTABLE_API_KEY=YOUR_AIRTABLE_API_KEY_HERE
VITE_AIRTABLE_BASE_ID=app6JnIwjLZNeNoUn
VITE_AIRTABLE_TABLE_NAME=Profile
VITE_WEBHOOK_URL=https://n8n.graceagent.co/webhook/kitchen-update
VITE_REFRESH_INTERVAL=5000
```

✅ **All set! No changes needed.**

### 3. Verify Airtable Setup (2 minutes)

Make sure your Airtable "Profile" table has these **exact** field names:

Required fields:
- ✅ `Customer Name`
- ✅ `Phone Number`
- ✅ `Table Name`
- ✅ `Order Items` (JSON format)
- ✅ `Total Amount`
- ✅ `Status`
- ✅ `Chat ID`

Optional fields:
- ✅ `Customer Notes`
- ✅ `Kitchen Notes`

**Order Items format example:**
```json
[
  {"name": "Jollof Rice", "quantity": 2, "price": 2500},
  {"name": "Fried Rice", "quantity": 1, "price": 2000}
]
```

### 4. Start Development Server (30 seconds)

```bash
npm run dev
```

Open browser: `http://localhost:3000`

## Testing Checklist

- [ ] Orders appear in "New Orders" column
- [ ] Can select preparation time
- [ ] "Accept Order" button works
- [ ] Timer starts and counts down
- [ ] Timer changes color (green → yellow → red)
- [ ] Can add kitchen notes
- [ ] "Reject" opens modal with reasons
- [ ] Orders move between columns
- [ ] Completed orders appear in bottom section
- [ ] Auto-refresh works (wait 5 seconds)
- [ ] Manual refresh button works

## Common Issues

### ❌ Orders not loading?
```bash
# Check browser console (F12)
# Verify Airtable credentials in .env
# Ensure field names match exactly (case-sensitive!)
```

### ❌ Webhook error 500?
```bash
# Check n8n workflow is active
# Verify webhook URL in .env
# Check browser Network tab for request details
```

### ❌ Timer not working?
```bash
# Check browser console for errors
# Ensure localStorage is enabled
# Try refreshing the page
```

## Next Steps

1. ✅ **Add Sound Files** (optional)
   - Download from https://mixkit.co/free-sound-effects/
   - Place in `public/sounds/` folder
   - Name them `new-order.mp3` and `timer-expired.mp3`

2. ✅ **Test with Real Orders**
   - Create test orders in Airtable
   - Watch them appear in the system
   - Test the complete workflow

3. ✅ **Deploy to Production**
   - See `DEPLOYMENT.md` for Render deployment
   - Or deploy to Vercel/Netlify

## Need Help?

- 📖 Read full documentation: `README.md`
- 🚀 Deployment guide: `DEPLOYMENT.md`
- 🔧 Check browser console for errors
- 📊 Verify Airtable data format

---

**You're all set! Happy cooking!** 👨‍🍳
