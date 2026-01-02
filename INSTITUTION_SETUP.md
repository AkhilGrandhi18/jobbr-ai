# Institution Table Setup Guide

## Error: "Could not find the table 'public.institutions' in the schema cache"

This error occurs because the `institutions` table hasn't been created in your Supabase database yet.

## Solution: Run the SQL Schema

### Step 1: Open Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** (in the left sidebar)

### Step 2: Create the Institutions Table
1. Click **New Query** button
2. Copy the **entire contents** of `supabase-institutions-schema.sql`
3. Paste it into the SQL Editor
4. Click **Run** (or press Ctrl+Enter)

### Step 3: Verify Table Creation
1. Go to **Table Editor** in the left sidebar
2. You should see the `institutions` table listed
3. Verify it has all the columns:
   - id
   - institution_name
   - city
   - district
   - affiliated_under
   - state
   - country
   - email_domain
   - password_hash
   - subscription_status
   - created_at
   - updated_at

### Step 4: Verify RLS Policies
1. In the Table Editor, click on the `institutions` table
2. Go to the **Policies** tab
3. You should see the RLS policies:
   - "Allow public institution registration"
   - "Institutions can view their own data"

## Quick SQL to Run

If you prefer, you can run this simplified version:

```sql
-- Create institutions table
CREATE TABLE IF NOT EXISTS institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_name TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  affiliated_under TEXT NOT NULL,
  state TEXT NOT NULL,
  country TEXT NOT NULL,
  email_domain TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  subscription_status TEXT NOT NULL DEFAULT 'pending' CHECK (subscription_status IN ('pending', 'active', 'expired', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on email_domain
CREATE INDEX IF NOT EXISTS idx_institutions_email_domain ON institutions(email_domain);

-- Enable RLS
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow public institution registration"
  ON institutions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Institutions can view their own data"
  ON institutions FOR SELECT
  TO authenticated
  USING (true);
```

## After Running the Schema

Once the table is created, try registering an institution again. The error should be resolved.

## Troubleshooting

If you still get errors after running the schema:
1. **Refresh your Supabase dashboard** - Sometimes the schema cache needs to refresh
2. **Check for errors in SQL Editor** - Make sure all SQL statements executed successfully
3. **Verify table exists** - Check Table Editor to confirm the table was created
4. **Check RLS is enabled** - Make sure Row Level Security is enabled on the table



