# Quick Setup Guide

## Step 1: Supabase Setup

1. Go to https://supabase.com and create a new project
2. Wait for the project to be ready (2-3 minutes)

## Step 2: Configure Google OAuth

1. In Supabase Dashboard, go to **Authentication** > **Providers**
2. Find **Google** and enable it
3. You'll need Google OAuth credentials:
   - Go to https://console.cloud.google.com
   - Create a new project or select existing
   - Enable Google+ API
   - Go to **Credentials** > **Create Credentials** > **OAuth 2.0 Client ID**
   - Application type: **Web application**
   - Authorized redirect URIs: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
   - Copy Client ID and Client Secret to Supabase

## Step 3: Create Database Table

1. In Supabase Dashboard, go to **SQL Editor**
2. Copy and paste the contents of `supabase-setup.sql`
3. Click **Run**

## Step 4: Get Your Credentials

1. Go to **Project Settings** > **API**
2. Copy:
   - Project URL
   - anon/public key

## Step 5: Configure Environment Variables

Create `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Step 6: Run the App

```bash
npm run dev
```

Open http://localhost:3000

## Step 7: Deploy to Vercel

1. Push code to GitHub
2. Go to https://vercel.com
3. Import your repository
4. Add the same environment variables (update NEXT_PUBLIC_SITE_URL to your Vercel URL)
5. Deploy
6. Update Google OAuth redirect URI to include your Vercel URL

## Testing Real-time

1. Open app in two browser tabs
2. Add a bookmark in one tab
3. See it appear instantly in the other tab!
