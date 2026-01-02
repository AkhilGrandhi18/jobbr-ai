# Supabase Setup Instructions

## Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - Project name: `interview-simulator` (or your choice)
   - Database password: (save this securely)
   - Region: Choose closest to you
5. Wait for project to be created (2-3 minutes)

## Step 2: Get API Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (this is your `NEXT_PUBLIC_SUPABASE_URL`)
   - **anon/public key** (this is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`)

## Step 3: Create Database Tables

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy and paste the entire contents of `supabase-schema.sql`
4. Click **Run** (or press Ctrl+Enter)
5. Verify tables were created by going to **Table Editor** - you should see:
   - `interview_sessions`
   - `interview_rounds`
   - `feedback_reports`

## Step 4: Create Storage Bucket

1. In your Supabase dashboard, go to **Storage**
2. Click **New bucket**
3. Name: `resumes`
4. **Public bucket**: Toggle ON (or OFF if you want private - then adjust RLS policies)
5. Click **Create bucket**

### Storage Policies (if bucket is public, these are optional)

If you want to restrict access, go to **Storage** → **Policies** → **resumes** and add:

**Allow public read:**
```sql
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'resumes');
```

**Allow public upload:**
```sql
CREATE POLICY "Public Upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'resumes');
```

## Step 5: Configure Environment Variables

1. Create or update `.env.local` in your project root
2. Add the following:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here

# Keep your existing Gemini API key
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

3. Replace `your_project_url_here` and `your_anon_key_here` with values from Step 2

## Step 6: Install Dependencies

```bash
npm install
```

This will install `@supabase/supabase-js` which was added to `package.json`.

## Step 7: Restart Development Server

```bash
# Stop current server (Ctrl+C)
npm run dev
```

## Step 8: Test the Application

1. Go to `http://localhost:3000`
2. Click "Start Interview Simulation"
3. Upload a resume, enter job description, select experience level
4. Verify that:
   - Resume uploads successfully
   - Session is created in Supabase
   - You can navigate between interview rounds
   - Data persists after page refresh

## Verification Checklist

- [ ] Supabase project created
- [ ] Database tables created (check Table Editor)
- [ ] Storage bucket `resumes` created
- [ ] Environment variables added to `.env.local`
- [ ] Dependencies installed (`npm install`)
- [ ] Dev server restarted
- [ ] Can create a new interview session
- [ ] Resume uploads to Supabase Storage
- [ ] Session data persists in Firestore

## Troubleshooting

### "Missing Supabase environment variables" error
- Check that `.env.local` exists in project root
- Verify variable names are exactly: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Restart dev server after adding variables

### "relation does not exist" error
- Run the SQL schema from `supabase-schema.sql` in SQL Editor
- Check that all three tables were created

### Resume upload fails
- Verify `resumes` bucket exists in Storage
- Check bucket is set to public (or policies are configured)
- Check browser console for detailed error messages

### Session data not persisting
- Check browser console for Supabase errors
- Verify RLS policies allow anonymous access (if not using auth)
- Check Supabase dashboard → Table Editor to see if data is being saved

## Data Structure

### Session Flow
1. User uploads resume → stored in `resumes` bucket
2. Session created in `interview_sessions` table
3. Session ID stored in browser `sessionStorage` (temporary)
4. Round data saved to `interview_rounds` table
5. Final feedback saved to `feedback_reports` table

### Session ID Management
- Session ID is generated on client side using `crypto.randomUUID()`
- Stored in `sessionStorage` (cleared when browser closes)
- Used to fetch/update session data from Supabase
- All data is keyed by this session ID

## Next Steps (Optional)

- Add user authentication (Supabase Auth)
- Implement session expiration/cleanup
- Add analytics on interview performance
- Export interview data as PDF

