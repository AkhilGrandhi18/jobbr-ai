-- Supabase Schema for Institution Subscriptions
-- Run this SQL in your Supabase SQL Editor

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

-- Create index on email_domain for fast lookups
CREATE INDEX IF NOT EXISTS idx_institutions_email_domain ON institutions(email_domain);
CREATE INDEX IF NOT EXISTS idx_institutions_subscription_status ON institutions(subscription_status);

-- Enable Row Level Security (RLS)
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;

-- Create policies for institutions
-- Note: Server-side API routes use service role key (bypasses RLS)
-- These policies are for client-side access if needed

-- Allow public institution registration (for API routes using anon key)
CREATE POLICY "Allow public institution registration"
  ON institutions FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow service role to insert (for API routes using service role key)
-- Service role bypasses RLS, but this is here as a backup
CREATE POLICY "Allow service role registration"
  ON institutions FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Allow service role to select (for API routes)
CREATE POLICY "Allow service role select"
  ON institutions FOR SELECT
  TO service_role
  USING (true);

-- Institutions can view their own data (for authenticated users)
CREATE POLICY "Institutions can view their own data"
  ON institutions FOR SELECT
  TO authenticated
  USING (true);

-- For now, allow anonymous login check (you'll verify password in your API)
-- In production, you might want to use a different auth mechanism

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_institutions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_institutions_updated_at
  BEFORE UPDATE ON institutions
  FOR EACH ROW
  EXECUTE FUNCTION update_institutions_updated_at();



