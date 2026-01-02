import { supabase } from './supabase';

/**
 * Get current authenticated user
 */
export async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

/**
 * Get current session
 */
export async function getSession() {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  } catch (error) {
    console.error('Error getting session:', error);
    return null;
  }
}

/**
 * Sign up with email and password
 */
export async function signUp(email: string, password: string, name: string): Promise<{
  user: any;
  error: string | null;
  needsConfirmation?: boolean;
  message?: string;
}> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
        },
        emailRedirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth?confirmed=true`,
      },
    });

    if (error) throw error;
    
    // Check if email confirmation is required
    // If user is null but no error, it means confirmation email was sent
    if (!data.user && !error) {
      return { 
        user: null, 
        error: null, 
        needsConfirmation: true,
        message: 'Please check your email to confirm your account before signing in.'
      };
    }
    
    return { user: data.user, error: null, needsConfirmation: false };
  } catch (error: any) {
    console.error('Error signing up:', error);
    return { user: null, error: error.message || 'Failed to sign up', needsConfirmation: false };
  }
}

/**
 * Resend confirmation email
 */
export async function resendConfirmationEmail(email: string) {
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
      options: {
        emailRedirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth?confirmed=true`,
      },
    });

    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    console.error('Error resending confirmation email:', error);
    return { error: error.message || 'Failed to resend confirmation email' };
  }
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string): Promise<{
  user: any;
  error: string | null;
  message?: string;
}> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Check if error is due to email not confirmed
      if (error.message?.toLowerCase().includes('email not confirmed') || 
          error.message?.toLowerCase().includes('email_not_confirmed')) {
        return { 
          user: null, 
          error: 'EMAIL_NOT_CONFIRMED',
          message: 'Please check your email and click the confirmation link before signing in.'
        };
      }
      throw error;
    }
    
    return { user: data.user, error: null };
  } catch (error: any) {
    console.error('Error signing in:', error);
    return { user: null, error: error.message || 'Failed to sign in' };
  }
}

/**
 * Sign out
 */
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    console.error('Error signing out:', error);
    return { error: error.message || 'Failed to sign out' };
  }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession();
  return !!session;
}

/**
 * Get user's name from metadata
 */
export function getUserName(user: any): string {
  return user?.user_metadata?.name || user?.email?.split('@')[0] || 'User';
}

