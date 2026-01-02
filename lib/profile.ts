import { supabase } from './supabase';
import { getCurrentUser } from './auth';

export interface UserProfile {
  id: string;
  user_id: string;
  name: string | null;
  profile_picture_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExamResult {
  id: string;
  user_id: string;
  session_id: string | null;
  exam_date: string;
  overall_score: number;
  written_score: number | null;
  technical_score: number | null;
  behavioral_score: number | null;
  topics_covered: any;
  feedback_summary: string | null;
  created_at: string;
}

/**
 * Get or create user profile
 */
export async function getUserProfile(): Promise<{ profile: UserProfile | null; error: Error | null }> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { profile: null, error: new Error('User not authenticated') };
    }

    // Try to get existing profile
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      // Error other than "not found"
      console.error('Error fetching profile:', error);
      return { profile: null, error: new Error(error.message) };
    }

    if (data) {
      return { profile: data as UserProfile, error: null };
    }

    // Profile doesn't exist, create it
    const userName = user.user_metadata?.name || user.email?.split('@')[0] || 'User';
    const { data: newProfile, error: createError } = await supabase
      .from('user_profiles')
      .insert({
        user_id: user.id,
        name: userName,
      })
      .select()
      .single();

    if (createError) {
      console.error('Error creating profile:', createError);
      return { profile: null, error: new Error(createError.message) };
    }

    return { profile: newProfile as UserProfile, error: null };
  } catch (error) {
    console.error('Error in getUserProfile:', error);
    return { 
      profile: null, 
      error: error instanceof Error ? error : new Error('Failed to get user profile') 
    };
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(updates: {
  name?: string;
  profile_picture_url?: string;
}): Promise<{ error: Error | null }> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { error: new Error('User not authenticated') };
    }

    const { error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error updating profile:', error);
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (error) {
    console.error('Error in updateUserProfile:', error);
    return { 
      error: error instanceof Error ? error : new Error('Failed to update profile') 
    };
  }
}

/**
 * Upload profile picture to Supabase Storage
 */
export async function uploadProfilePicture(file: File): Promise<{ url: string | null; error: Error | null }> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { url: null, error: new Error('User not authenticated') };
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;
    const filePath = `profiles/${fileName}`;

    // Convert file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const { data, error } = await supabase.storage
      .from('profiles')
      .upload(filePath, arrayBuffer, {
        contentType: file.type,
        upsert: true,
      });

    if (error) {
      console.error('Error uploading profile picture:', error);
      return { url: null, error: new Error(error.message) };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('profiles')
      .getPublicUrl(filePath);

    return { url: urlData.publicUrl, error: null };
  } catch (error) {
    console.error('Error in uploadProfilePicture:', error);
    return { 
      url: null, 
      error: error instanceof Error ? error : new Error('Failed to upload profile picture') 
    };
  }
}

/**
 * Get all exam results for current user
 */
export async function getUserExamResults(): Promise<{ results: ExamResult[]; error: Error | null }> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { results: [], error: new Error('User not authenticated') };
    }

    const { data, error } = await supabase
      .from('exam_results')
      .select('*')
      .eq('user_id', user.id)
      .order('exam_date', { ascending: false });

    if (error) {
      console.error('Error fetching exam results:', error);
      return { results: [], error: new Error(error.message) };
    }

    return { results: (data || []) as ExamResult[], error: null };
  } catch (error) {
    console.error('Error in getUserExamResults:', error);
    return { 
      results: [], 
      error: error instanceof Error ? error : new Error('Failed to fetch exam results') 
    };
  }
}

/**
 * Save exam result
 */
export async function saveExamResult(data: {
  sessionId: string;
  overallScore: number;
  writtenScore?: number;
  technicalScore?: number;
  behavioralScore?: number;
  topicsCovered?: any;
  feedbackSummary?: string;
}): Promise<{ error: Error | null }> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { error: new Error('User not authenticated') };
    }

    const { error } = await supabase
      .from('exam_results')
      .insert({
        user_id: user.id,
        session_id: data.sessionId,
        overall_score: data.overallScore,
        written_score: data.writtenScore || null,
        technical_score: data.technicalScore || null,
        behavioral_score: data.behavioralScore || null,
        topics_covered: data.topicsCovered || null,
        feedback_summary: data.feedbackSummary || null,
      });

    if (error) {
      console.error('Error saving exam result:', error);
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (error) {
    console.error('Error in saveExamResult:', error);
    return { 
      error: error instanceof Error ? error : new Error('Failed to save exam result') 
    };
  }
}



