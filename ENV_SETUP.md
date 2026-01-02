# Environment Variables Setup

## Required Environment Variables

Add these to your `.env.local` file:

### Supabase Client (Public)
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Supabase Service Role (Server-side only)
```env
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## How to Get Your Service Role Key

1. Go to your Supabase Dashboard
2. Navigate to **Settings** → **API**
3. Find the **service_role** key (NOT the anon key)
4. Copy it and add it to `.env.local` as `SUPABASE_SERVICE_ROLE_KEY`

⚠️ **IMPORTANT SECURITY NOTE:**
- The service role key **MUST NEVER** be exposed to the client
- It bypasses Row Level Security (RLS)
- Only use it in API routes (server-side code)
- Never commit it to version control (it's already in `.gitignore`)

## Why We Need the Service Role Key

The service role key is used in API routes to:
- Bypass RLS policies for server-side operations
- Insert institution data without authentication
- Query institution data for login/registration checks

This is safe because:
- API routes run on the server, not in the browser
- The key is never sent to the client
- It's only used for administrative operations

