# Smart Bookmark Manager

A real-time bookmark management application built with Next.js and Supabase.

## Live Demo

🔗 **[View Live App](YOUR_VERCEL_URL_HERE)**

Test it yourself:
1. Sign in with your Google account
2. Add bookmarks
3. Open in multiple tabs to see real-time sync

## Features

- 🔐 **Google OAuth** - Secure authentication, no passwords
- 📚 **CRUD Operations** - Add and delete bookmarks with URL + title
- 🔒 **Private Data** - Each user sees only their own bookmarks (Row Level Security)
- ⚡ **Real-time Sync** - Changes appear instantly across all open tabs
- 🎨 **Clean UI** - Responsive design with Tailwind CSS
- 🚀 **Production Ready** - Deployed on Vercel

## Tech Stack

- **Next.js 15** - React framework with App Router
- **Supabase** - Backend (PostgreSQL, Auth, Realtime)
- **Tailwind CSS** - Styling
- **TypeScript** - Type safety

## Architecture

### Authentication Flow
```
User → Google OAuth → Supabase Auth → JWT Token → Session Cookie
```

### Data Flow
```
Client → Supabase Client → PostgreSQL (RLS) → Real-time Broadcast → All Clients
```

### Security
- Row Level Security (RLS) enforces data isolation at database level
- OAuth tokens stored in HTTP-only cookies
- PKCE flow for enhanced OAuth security

## Project Structure

```
app/
  api/auth/callback/route.ts    # OAuth callback handler
  login/page.tsx                 # Login page
  page.tsx                       # Main app (Server Component)
  layout.tsx                     # Root layout
  globals.css                    # Global styles

components/
  AddBookmark.tsx                # Add form (Client Component)
  BookmarkList.tsx               # List with real-time (Client Component)

lib/supabase/
  client.ts                      # Browser Supabase client
  server.ts                      # Server Supabase client

middleware.ts                    # Auth middleware for cookie handling
```

## Local Development

If you want to run this locally, see the [Setup Guide](notes-to-self/SETUP-GUIDE.md) for detailed instructions.

```bash
git clone <repo-url>
cd Abstrabit-assignment
npm install
# Configure .env.local with Supabase credentials
npm run dev
```

## Database Schema

```sql
CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Key Learnings

1. **Next.js 15 App Router** - Server Components by default, Client Components only when needed
2. **Supabase RLS** - Database-level security is more robust than application-level
3. **Real-time with PostgreSQL** - Leverages PostgreSQL's replication for WebSocket updates
4. **OAuth PKCE Flow** - Enhanced security for SPAs, requires proper cookie handling
5. **SSR with Auth** - Middleware pattern for handling auth cookies in Next.js

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [OAuth 2.0 Specification](https://oauth.net/2/)

## Problems Encountered & Solutions

### Problem 1: PKCE Code Verifier Not Found
**Issue**: OAuth callback failed with "PKCE code verifier not found in storage" error.

**Root Cause**: Next.js 15's async cookies API wasn't properly handling Supabase's PKCE flow cookies.

**Solution**: 
- Created middleware to handle cookie operations during auth flow
- Implemented proper cookie get/set/remove methods in server Supabase client
- Used `@supabase/ssr` package for SSR-compatible cookie handling

### Problem 2: Real-time Not Triggering
**Issue**: Bookmarks weren't syncing across tabs in real-time.

**Root Cause**: Realtime wasn't enabled on the bookmarks table.

**Solution**:
- Added `ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;` to SQL setup
- Implemented proper channel subscription with cleanup in useEffect
- Used `postgres_changes` event listener for all database operations

### Problem 3: Row Level Security Blocking Queries
**Issue**: Users couldn't see their own bookmarks after insertion.

**Root Cause**: RLS was enabled but policies weren't created.

**Solution**:
- Created separate policies for SELECT, INSERT, and DELETE operations
- Each policy checks `auth.uid() = user_id` to ensure data isolation
- Tested with multiple user accounts to verify isolation

### Problem 4: Hydration Errors
**Issue**: "Text content does not match server-rendered HTML" errors.

**Root Cause**: Mixing server and client component logic incorrectly.

**Solution**:
- Separated Server Components (auth checks, initial data) from Client Components (interactivity)
- Used `'use server'` directive for server actions
- Used `'use client'` directive only for components needing hooks or event handlers

### Problem 5: OAuth Redirect Loop
**Issue**: After Google sign-in, app redirected to error page.

**Root Cause**: Callback route wasn't properly exchanging authorization code for session.

**Solution**:
- Implemented proper callback handler using `exchangeCodeForSession`
- Configured correct redirect URLs in both Supabase and Google Cloud Console
- Added error handling to redirect to login on failure instead of showing error page

### Problem 6: Real-time INSERT Events Not Broadcasting
**Issue**: DELETE operations synced across tabs instantly, but INSERT operations didn't trigger real-time updates in other tabs.

**Root Cause**: Supabase Realtime has a known issue with INSERT events when Row Level Security is enabled - the broadcast fires before the database transaction fully commits, making the new row invisible to immediate queries.

**Solution**:
- Implemented custom event system using `window.dispatchEvent` for same-tab updates (instant feedback)
- Added 500ms delay to real-time refetch to allow database transaction to commit
- Combined approach ensures smooth UX: same-tab updates are instant, cross-tab updates work for all operations
- DELETE operations work perfectly in real-time across all tabs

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

### 1. Authentication
Users sign in via Google OAuth. Supabase handles the OAuth flow and creates a session.

### 2. Data Storage
Bookmarks are stored in PostgreSQL with `user_id` foreign key to `auth.users`.

### 3. Row Level Security
Database policies ensure users can only access their own bookmarks:
```sql
CREATE POLICY "Users see own bookmarks"
  ON bookmarks FOR SELECT
  USING (auth.uid() = user_id);
```

### 4. Real-time Updates
Supabase Realtime uses PostgreSQL's replication to broadcast changes:
```typescript
supabase
  .channel('bookmarks')
  .on('postgres_changes', { event: '*', table: 'bookmarks' }, () => {
    fetchBookmarks() // Refetch when any change occurs
  })
  .subscribe()
```

### 5. Server/Client Separation
- **Server Components**: Handle auth checks, initial data fetching
- **Client Components**: Handle interactivity, real-time subscriptions
- **Server Actions**: Handle mutations (sign in, sign out)

---

**Built for Abstrabit Assignment** | [GitHub Repository](YOUR_GITHUB_URL)
