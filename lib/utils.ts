import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { getSession, updateSession, createSession as createSupabaseSession } from "./supabaseStorage";
import type { InterviewSession } from "./supabase";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Keep the same interface for backward compatibility
export interface SessionData {
  id?: string;
  resume?: string;
  resumeUrl?: string;
  resumeFileName?: string;
  resumeText?: string;
  jobDescription: string;
  experienceLevel: "fresher" | "1 year" | "2 years";
  timestamp?: number;
  rounds?: {
    written?: any;
    technical?: any;
    behavioral?: any;
  };
  finalFeedback?: any;
}

// Store session ID in sessionStorage (temporary, cleared on browser close)
const SESSION_ID_KEY = "interviewSessionId";

/**
 * Get the current session ID from sessionStorage
 */
function getSessionId(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(SESSION_ID_KEY);
}

/**
 * Set the current session ID in sessionStorage
 */
function setSessionId(sessionId: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SESSION_ID_KEY, sessionId);
}

/**
 * Clear the session ID from sessionStorage
 */
function clearSessionId(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(SESSION_ID_KEY);
}

/**
 * Get session data from Supabase
 * Maintains the same interface as the old localStorage version
 */
export async function getSessionData(): Promise<SessionData | null> {
  if (typeof window === "undefined") return null;
  
  const sessionId = getSessionId();
  if (!sessionId) return null;

  try {
    const { data, error } = await getSession(sessionId);
    if (error || !data) {
      console.error("Error fetching session:", error);
      return null;
    }

    // Transform Supabase data to match old SessionData interface
    const sessionData: SessionData = {
      id: data.id,
      resumeUrl: data.resume_url || undefined,
      resumeText: data.resume_text || undefined,
      jobDescription: data.job_description,
      experienceLevel: data.experience_level as "fresher" | "1 year" | "2 years",
      timestamp: new Date(data.created_at).getTime(),
      rounds: data.rounds || {},
      finalFeedback: data.final_feedback || undefined,
    };

    return sessionData;
  } catch (error) {
    console.error("Error getting session data:", error);
    return null;
  }
}

/**
 * Save session data to Supabase
 * Maintains the same interface as the old localStorage version
 */
export async function saveSessionData(data: Partial<SessionData>): Promise<void> {
  if (typeof window === "undefined") return;

  let sessionId = getSessionId();

  // If no session ID and we have data to save, create a new session
  if (!sessionId && data.jobDescription && data.experienceLevel) {
    const { sessionId: newSessionId, error } = await createSupabaseSession({
      resumeText: data.resumeText,
      resumeUrl: data.resumeUrl,
      jobDescription: data.jobDescription,
      experienceLevel: data.experienceLevel,
    });

    if (error || !newSessionId) {
      console.error("Error creating session:", error);
      return;
    }

    sessionId = newSessionId;
    setSessionId(sessionId);
  }

  if (!sessionId) {
    console.error("No session ID available");
    return;
  }

  try {
    // Get existing session to merge data
    const { data: existingSession } = await getSession(sessionId);
    
    // Prepare update data
    const updates: Partial<InterviewSession> = {};

    if (data.jobDescription !== undefined) {
      updates.job_description = data.jobDescription;
    }
    if (data.experienceLevel !== undefined) {
      updates.experience_level = data.experienceLevel;
    }
    if (data.resumeText !== undefined) {
      updates.resume_text = data.resumeText;
    }
    if (data.resumeUrl !== undefined) {
      updates.resume_url = data.resumeUrl;
    }
    if (data.rounds !== undefined) {
      updates.rounds = data.rounds as any;
    }
    if (data.finalFeedback !== undefined) {
      updates.final_feedback = data.finalFeedback as any;
    }
    if (data.rounds && Object.keys(data.rounds).length > 0) {
      // Check if all rounds are completed
      const allCompleted = 
        data.rounds.written?.completed &&
        data.rounds.technical?.completed &&
        data.rounds.behavioral?.completed;
      if (allCompleted) {
        updates.status = 'completed';
      }
    }

    const { error } = await updateSession(sessionId, updates);
    if (error) {
      console.error("Error saving session data:", error);
    }
  } catch (error) {
    console.error("Error saving session data:", error);
  }
}

/**
 * Clear session data
 * Maintains the same interface as the old localStorage version
 */
export function clearSessionData(): void {
  if (typeof window === "undefined") return;
  clearSessionId();
  // Note: We don't delete from Supabase here to allow recovery
  // If you want to delete, call deleteSession from supabaseStorage
}


