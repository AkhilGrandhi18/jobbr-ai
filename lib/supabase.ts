import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env.local file.');
}

// Client-side Supabase client (uses anon key, respects RLS)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side Supabase client (uses service role key, bypasses RLS)
// Only use this in API routes, never expose to client
export function createServerClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!serviceRoleKey) {
    // Fallback to anon key if service role key is not set (for development)
    console.warn('SUPABASE_SERVICE_ROLE_KEY not set, using anon key. This may cause RLS issues.');
    return supabase;
  }
  
  // We've already validated supabaseUrl at module level, so it's safe to assert
  return createClient(supabaseUrl!, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

// Database types
export interface InterviewSession {
  id: string;
  user_email?: string | null;
  resume_text: string | null;
  resume_url: string | null;
  job_description: string;
  experience_level: string;
  created_at: string;
  status: 'in_progress' | 'completed';
  rounds?: {
    written?: any;
    technical?: any;
    behavioral?: any;
  };
  final_feedback?: any;
}

export interface InterviewRound {
  id: string;
  session_id: string;
  round_number: number;
  round_type: 'written' | 'technical' | 'hr';
  questions: any;
  answers: any;
  score?: number | null;
  feedback?: string | null;
  completed_at?: string | null;
}

export interface FeedbackReport {
  id: string;
  session_id: string;
  overall_score: number;
  strengths: any;
  weaknesses: any;
  improvement_plan: string;
  created_at: string;
}

