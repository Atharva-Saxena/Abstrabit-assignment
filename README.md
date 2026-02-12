# Smart Bookmark Manager

A real-time bookmark management application built with Next.js and Supabase.

## Features

- 🔐 Google OAuth authentication (no email/password)
- 📚 Add and delete bookmarks (URL + title)
- 🔒 Private bookmarks per user
- ⚡ Real-time updates across multiple tabs
- 🎨 Clean UI with Tailwind CSS
- 🚀 Deployed on Vercel

## Tech Stack

- **Next.js 15** (App Router)
- **Supabase** (Authentication, Database, Realtime)
- **Tailwind CSS** (Styling)
- **TypeScript**

## Live Demo

[Your Vercel URL here]

## Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd Abstrabit-assignment
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API to get your credentials
3. Go to Authentication > Providers and enable Google OAuth:
   - Add your Google Client ID and Secret
   - Add authorized redirect URL: `https://your-project.supabase.co/auth/v1/callback`

### 4. Create the database table

Run this SQL in Supabase SQL Editor:

```sql
-- Create bookmarks table
create table bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  title text not null,
  url text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table bookmarks enable row level security;

-- Create policy: Users can only see their own bookmarks
create policy "Users can view own bookmarks"
  on bookmarks for select
  using (auth.uid() = user_id);

-- Create policy: Users can insert their own bookmarks
create policy "Users can insert own bookmarks"
  on bookmarks for insert
  with check (auth.uid() = user_id);

-- Create policy: Users can delete their own bookmarks
create policy "Users can delete own bookmarks"
  on bookmarks for delete
  using (auth.uid() = user_id);

-- Enable Realtime
alter publication supabase_realtime add table bookmarks;
```

### 5. Configure environment variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment on Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your Vercel URL)
4. Deploy

### 3. Update Google OAuth redirect URL

In Google Cloud Console, add your Vercel URL to authorized redirect URIs:
- `https://your-project.supabase.co/auth/v1/callback`

## Problems Encountered and Solutions

### Problem 1: Real-time Updates Not Working
**Issue**: Bookmarks weren't updating in real-time across tabs.

**Solution**: 
- Enabled Realtime on the bookmarks table using `alter publication supabase_realtime add table bookmarks`
- Implemented Supabase Realtime channels in the BookmarkList component
- Used `postgres_changes` event listener to detect any changes to the bookmarks table

### Problem 2: Row Level Security (RLS) Blocking Queries
**Issue**: Users couldn't see their bookmarks even after adding them.

**Solution**: 
- Created proper RLS policies for SELECT, INSERT, and DELETE operations
- Ensured policies check `auth.uid() = user_id` to restrict access to own bookmarks only
- This ensures data privacy between users

### Problem 3: OAuth Callback Handling
**Issue**: After Google sign-in, users were redirected but not authenticated.

**Solution**: 
- Created `/api/auth/callback` route to handle the OAuth code exchange
- Used `exchangeCodeForSession` to convert the authorization code into a session
- Properly configured redirect URLs in both Supabase and Google Cloud Console

### Problem 4: Server/Client Component Separation
**Issue**: Mixing server and client code caused hydration errors.

**Solution**: 
- Used 'use server' for server actions (signOut, signInWithGoogle)
- Used 'use client' for interactive components (BookmarkList, AddBookmark)
- Properly separated concerns between server and client components

### Problem 5: Cookie Management in Next.js 15
**Issue**: Next.js 15 changed how cookies work (async cookies).

**Solution**: 
- Updated Supabase client creation to use async/await with cookies
- Used `@supabase/ssr` package for proper cookie handling
- Implemented proper cookie getAll/setAll methods

## Project Structure

```
├── app/
│   ├── api/auth/callback/    # OAuth callback handler
│   ├── login/                # Login page
│   ├── page.tsx              # Main bookmarks page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
├── components/
│   ├── AddBookmark.tsx       # Add bookmark form
│   └── BookmarkList.tsx      # Bookmark list with real-time updates
├── lib/
│   └── supabase/
│       ├── client.ts         # Client-side Supabase client
│       └── server.ts         # Server-side Supabase client
└── README.md
```

## How It Works

1. **Authentication**: Users sign in with Google OAuth through Supabase Auth
2. **Adding Bookmarks**: Form submits to Supabase database with user_id
3. **Real-time Updates**: Supabase Realtime broadcasts changes to all connected clients
4. **Privacy**: Row Level Security ensures users only see their own bookmarks
5. **Deletion**: Users can delete their bookmarks, triggering real-time updates

## Testing Real-time Updates

1. Open the app in two browser tabs
2. Sign in with the same account
3. Add a bookmark in one tab
4. Watch it appear instantly in the other tab
5. Delete a bookmark in one tab
6. Watch it disappear from the other tab

## License

MIT
