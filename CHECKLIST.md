# Deployment Checklist

## Before Deploying

- [ ] Supabase project created
- [ ] Google OAuth configured in Supabase
- [ ] Database table created (run supabase-setup.sql)
- [ ] Environment variables set in .env.local
- [ ] App tested locally (npm run dev)
- [ ] Real-time updates tested (open 2 tabs)

## Deploy to Vercel

- [ ] Code pushed to GitHub
- [ ] Vercel project created
- [ ] Environment variables added to Vercel:
  - NEXT_PUBLIC_SUPABASE_URL
  - NEXT_PUBLIC_SUPABASE_ANON_KEY
  - NEXT_PUBLIC_SITE_URL (your Vercel URL)
- [ ] Deployed successfully
- [ ] Update Google OAuth redirect URI with Vercel URL
- [ ] Test login on production
- [ ] Test bookmark creation
- [ ] Test real-time updates on production

## Submission

- [ ] Live Vercel URL working
- [ ] GitHub repo is public
- [ ] README.md includes problems and solutions
