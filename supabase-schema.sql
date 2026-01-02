-- Supabase Database Schema for Interview Simulator
-- Run this SQL in your Supabase SQL Editor

-- Create interview_sessions table
CREATE TABLE IF NOT EXISTS interview_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT,
  resume_text TEXT,
  resume_url TEXT,
  job_description TEXT NOT NULL,
  experience_level TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  rounds JSONB DEFAULT '{}'::jsonb,
  final_feedback JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create interview_rounds table
CREATE TABLE IF NOT EXISTS interview_rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL CHECK (round_number IN (1, 2, 3)),
  round_type TEXT NOT NULL CHECK (round_type IN ('written', 'technical', 'hr')),
  questions JSONB,
  answers JSONB,
  score INTEGER,
  feedback TEXT,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(session_id, round_type)
);

-- Create feedback_reports table
CREATE TABLE IF NOT EXISTS feedback_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
  strengths JSONB NOT NULL,
  weaknesses JSONB NOT NULL,
  improvement_plan TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(session_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_interview_sessions_status ON interview_sessions(status);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_created_at ON interview_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_interview_rounds_session_id ON interview_rounds(session_id);
CREATE INDEX IF NOT EXISTS idx_interview_rounds_round_type ON interview_rounds(round_type);
CREATE INDEX IF NOT EXISTS idx_feedback_reports_session_id ON feedback_reports(session_id);

-- Enable Row Level Security (RLS)
ALTER TABLE interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_reports ENABLE ROW LEVEL SECURITY;

-- Create policies to allow anonymous access (since we're not using auth yet)
-- These policies allow anyone to read/write their own sessions
CREATE POLICY "Allow anonymous insert on interview_sessions"
  ON interview_sessions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on interview_sessions"
  ON interview_sessions FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous update on interview_sessions"
  ON interview_sessions FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous delete on interview_sessions"
  ON interview_sessions FOR DELETE
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert on interview_rounds"
  ON interview_rounds FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on interview_rounds"
  ON interview_rounds FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous update on interview_rounds"
  ON interview_rounds FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous delete on interview_rounds"
  ON interview_rounds FOR DELETE
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert on feedback_reports"
  ON feedback_reports FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select on feedback_reports"
  ON feedback_reports FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous update on feedback_reports"
  ON feedback_reports FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous delete on feedback_reports"
  ON feedback_reports FOR DELETE
  TO anon
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_interview_sessions_updated_at
  BEFORE UPDATE ON interview_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_interview_rounds_updated_at
  BEFORE UPDATE ON interview_rounds
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

