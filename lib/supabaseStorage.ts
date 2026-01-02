import { supabase } from './supabase';
import { InterviewSession, InterviewRound, FeedbackReport } from './supabase';

/**
 * Generate a unique session ID
 */
export function generateSessionId(): string {
  return crypto.randomUUID();
}

/**
 * Create a new interview session
 */
export async function createSession(data: {
  resumeText?: string;
  resumeUrl?: string;
  jobDescription: string;
  experienceLevel: string;
  userEmail?: string;
}): Promise<{ sessionId: string; error: Error | null }> {
  try {
    const sessionId = generateSessionId();
    
    const sessionData: Partial<InterviewSession> = {
      id: sessionId,
      user_email: data.userEmail || null,
      resume_text: data.resumeText || null,
      resume_url: data.resumeUrl || null,
      job_description: data.jobDescription,
      experience_level: data.experienceLevel,
      status: 'in_progress',
      created_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('interview_sessions')
      .insert(sessionData);

    if (error) {
      console.error('Error creating session:', error);
      return { sessionId: '', error: new Error(error.message) };
    }

    return { sessionId, error: null };
  } catch (error) {
    console.error('Error creating session:', error);
    return { 
      sessionId: '', 
      error: error instanceof Error ? error : new Error('Failed to create session') 
    };
  }
}

/**
 * Get session data by ID
 */
export async function getSession(sessionId: string): Promise<{ data: InterviewSession | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('interview_sessions')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (error) {
      console.error('Error fetching session:', error);
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as InterviewSession, error: null };
  } catch (error) {
    console.error('Error fetching session:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error : new Error('Failed to fetch session') 
    };
  }
}

/**
 * Update session data
 */
export async function updateSession(
  sessionId: string, 
  updates: Partial<InterviewSession>
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from('interview_sessions')
      .update(updates)
      .eq('id', sessionId);

    if (error) {
      console.error('Error updating session:', error);
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (error) {
    console.error('Error updating session:', error);
    return { 
      error: error instanceof Error ? error : new Error('Failed to update session') 
    };
  }
}

/**
 * Save or update interview round data
 */
export async function saveRound(data: {
  sessionId: string;
  roundType: 'written' | 'technical' | 'hr';
  roundNumber: number;
  questions?: any;
  answers?: any;
  score?: number;
  feedback?: string;
}): Promise<{ error: Error | null }> {
  try {
    // Check if round already exists
    const { data: existingRound } = await supabase
      .from('interview_rounds')
      .select('id')
      .eq('session_id', data.sessionId)
      .eq('round_type', data.roundType)
      .single();

    const roundData: Partial<InterviewRound> = {
      session_id: data.sessionId,
      round_number: data.roundNumber,
      round_type: data.roundType,
      questions: data.questions || null,
      answers: data.answers || null,
      score: data.score || null,
      feedback: data.feedback || null,
      completed_at: data.feedback ? new Date().toISOString() : null,
    };

    let error;
    if (existingRound) {
      // Update existing round
      const { error: updateError } = await supabase
        .from('interview_rounds')
        .update(roundData)
        .eq('id', existingRound.id);
      error = updateError;
    } else {
      // Insert new round
      const { error: insertError } = await supabase
        .from('interview_rounds')
        .insert(roundData);
      error = insertError;
    }

    if (error) {
      console.error('Error saving round:', error);
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (error) {
    console.error('Error saving round:', error);
    return { 
      error: error instanceof Error ? error : new Error('Failed to save round') 
    };
  }
}

/**
 * Get round data for a session
 */
export async function getRounds(sessionId: string): Promise<{ data: InterviewRound[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('interview_rounds')
      .select('*')
      .eq('session_id', sessionId)
      .order('round_number', { ascending: true });

    if (error) {
      console.error('Error fetching rounds:', error);
      return { data: [], error: new Error(error.message) };
    }

    return { data: (data || []) as InterviewRound[], error: null };
  } catch (error) {
    console.error('Error fetching rounds:', error);
    return { 
      data: [], 
      error: error instanceof Error ? error : new Error('Failed to fetch rounds') 
    };
  }
}

/**
 * Save final feedback report
 */
export async function saveFeedbackReport(data: {
  sessionId: string;
  overallScore: number;
  strengths: any;
  weaknesses: any;
  improvementPlan: string;
}): Promise<{ error: Error | null }> {
  try {
    const reportData: Partial<FeedbackReport> = {
      session_id: data.sessionId,
      overall_score: data.overallScore,
      strengths: data.strengths,
      weaknesses: data.weaknesses,
      improvement_plan: data.improvementPlan,
      created_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('feedback_reports')
      .insert(reportData);

    if (error) {
      console.error('Error saving feedback report:', error);
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (error) {
    console.error('Error saving feedback report:', error);
    return { 
      error: error instanceof Error ? error : new Error('Failed to save feedback report') 
    };
  }
}

/**
 * Get feedback report for a session
 */
export async function getFeedbackReport(sessionId: string): Promise<{ data: FeedbackReport | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('feedback_reports')
      .select('*')
      .eq('session_id', sessionId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return { data: null, error: null };
      }
      console.error('Error fetching feedback report:', error);
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as FeedbackReport, error: null };
  } catch (error) {
    console.error('Error fetching feedback report:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error : new Error('Failed to fetch feedback report') 
    };
  }
}

/**
 * Upload resume file to Supabase Storage
 */
export async function uploadResume(
  file: File,
  sessionId: string
): Promise<{ url: string | null; error: Error | null }> {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${sessionId}/${Date.now()}.${fileExt}`;
    const filePath = `resumes/${fileName}`;

    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const { data, error } = await supabase.storage
      .from('resumes')
      .upload(filePath, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('Error uploading resume:', error);
      return { url: null, error: new Error(error.message) };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('resumes')
      .getPublicUrl(filePath);

    return { url: urlData.publicUrl, error: null };
  } catch (error) {
    console.error('Error uploading resume:', error);
    return { 
      url: null, 
      error: error instanceof Error ? error : new Error('Failed to upload resume') 
    };
  }
}

/**
 * Download resume file from Supabase Storage
 */
export async function downloadResume(filePath: string): Promise<{ data: Blob | null; error: Error | null }> {
  try {
    const { data, error } = await supabase.storage
      .from('resumes')
      .download(filePath);

    if (error) {
      console.error('Error downloading resume:', error);
      return { data: null, error: new Error(error.message) };
    }

    return { data, error: null };
  } catch (error) {
    console.error('Error downloading resume:', error);
    return { 
      data: null, 
      error: error instanceof Error ? error : new Error('Failed to download resume') 
    };
  }
}

/**
 * Delete session and all related data
 */
export async function deleteSession(sessionId: string): Promise<{ error: Error | null }> {
  try {
    // Delete rounds
    await supabase
      .from('interview_rounds')
      .delete()
      .eq('session_id', sessionId);

    // Delete feedback reports
    await supabase
      .from('feedback_reports')
      .delete()
      .eq('session_id', sessionId);

    // Delete session
    const { error } = await supabase
      .from('interview_sessions')
      .delete()
      .eq('id', sessionId);

    if (error) {
      console.error('Error deleting session:', error);
      return { error: new Error(error.message) };
    }

    // Delete resume files from storage
    const { data: files } = await supabase.storage
      .from('resumes')
      .list(sessionId);
    
    if (files && files.length > 0) {
      const filePaths = files.map(f => `${sessionId}/${f.name}`);
      await supabase.storage
        .from('resumes')
        .remove(filePaths);
    }

    return { error: null };
  } catch (error) {
    console.error('Error deleting session:', error);
    return { 
      error: error instanceof Error ? error : new Error('Failed to delete session') 
    };
  }
}

