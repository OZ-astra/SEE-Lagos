# Deployment Guide - Render

This guide will help you deploy your Kitchen Display System to Render.

## Prerequisites

- GitHub account
- Render account (free tier available at https://render.com)
- Your code pushed to GitHub

## Step-by-Step Deployment

### 1. Push Code to GitHub

If you haven't already:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Kitchen Display System"

# Add your GitHub repository as remote
git remote add origin https://github.com/yourusername/kitchen-display-system.git

# Push to GitHub
git push -u origin main
```

### 2. Create Static Site on Render

1. Go to https://dashboard.render.com
2. Click "New +" button
3. Select "Static Site"

### 3. Connect GitHub Repository

1. Click "Connect a repository"
2. Authorize Render to access your GitHub
3. Select your `kitchen-display-system` repository

### 4. Configure Build Settings

Fill in these settings:

- **Name**: `kitchen-display-system` (or your preferred name)
- **Branch**: `main` (or your default branch)
- **Build Command**: `npm run build`
- **Publish Directory**: `dist`

### 5. Add Environment Variables

Click "Advanced" and add these environment variables:

| Key | Value |
|-----|-------|
| `VITE_AIRTABLE_API_KEY` | `YOUR_AIRTABLE_API_KEY_HERE` |
| `VITE_AIRTABLE_BASE_ID` | `app6JnIwjLZNeNoUn` |
| `VITE_AIRTABLE_TABLE_NAME` | `Profile` |
| `VITE_WEBHOOK_URL` | `https://n8n.graceagent.co/webhook/kitchen-update` |
| `VITE_REFRESH_INTERVAL` | `5000` |

**Important**: Make sure to copy the exact values from your `.env` file.

### 6. Deploy

1. Click "Create Static Site"
2. Render will start building your app
3. Wait for deployment to complete (usually 2-5 minutes)
4. You'll get a URL like: `https://kitchen-display-system.onrender.com`

### 7. Test Your Deployment

1. Visit your Render URL
2. Check if orders are loading from Airtable
3. Test accepting an order
4. Verify webhook is working (check n8n)
5. Test timer functionality
6. Test rejection flow

## Updating Your App

When you make changes:

```bash
# Make your changes
git add .
git commit -m "Update: description of changes"
git push

# Render will automatically redeploy
```

## Custom Domain (Optional)

1. Go to your site on Render dashboard
2. Click "Settings"
3. Scroll to "Custom Domain"
4. Add your domain (e.g., `kitchen.yourrestaurant.com`)
5. Update DNS records as instructed by Render

## Troubleshooting

### Build Fails

Check the build logs in Render dashboard:
- Ensure all dependencies are in `package.json`
- Verify Node.js version compatibility

### Environment Variables Not Working

- Make sure variables start with `VITE_`
- Rebuild after adding/changing variables
- Check for typos in variable names

### App Loads But Orders Don't Appear

- Check browser console for errors
- Verify Airtable API key is correct
- Ensure environment variables are set correctly
- Check Airtable field names match exactly

### Webhook Not Working

- Verify `VITE_WEBHOOK_URL` is correct
- Check n8n workflow is active
- Review webhook payload in browser network tab

## Render Free Tier Limitations

- Apps may spin down after 15 minutes of inactivity
- First request after spin-down may be slow (30-60 seconds)
- 750 hours/month free tier

**Tip**: For production use, consider upgrading to paid tier for 24/7 availability.

## Support

If you encounter issues:
1. Check Render logs in dashboard
2. Review browser console errors
3. Verify all environment variables
4. Contact Render support if needed

---

**Your Kitchen Display System is now live!** 🎉
