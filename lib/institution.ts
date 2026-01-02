export interface Institution {
  id: string;
  institution_name: string;
  city: string;
  district: string;
  affiliated_under: string;
  state: string;
  country: string;
  email_domain: string;
  subscription_status: 'pending' | 'active' | 'expired' | 'cancelled';
  created_at: string;
  updated_at: string;
}

/**
 * Validate email domain format
 */
export function validateEmailDomain(domain: string): { valid: boolean; error: string | null } {
  const trimmed = domain.trim().toLowerCase();
  
  if (!trimmed) {
    return { valid: false, error: 'Email domain is required' };
  }

  // Basic domain validation
  const domainRegex = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i;
  if (!domainRegex.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid email domain (e.g., example.edu)' };
  }

  // Check for common TLDs
  const validTlds = ['.edu', '.ac.in', '.edu.in', '.ac.uk', '.edu.au', '.com', '.org', '.net'];
  const hasValidTld = validTlds.some(tld => trimmed.endsWith(tld));
  
  if (!hasValidTld && !trimmed.includes('.')) {
    return { valid: false, error: 'Please enter a valid email domain format' };
  }

  return { valid: true, error: null };
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): { valid: boolean; error: string | null } {
  if (!password) {
    return { valid: false, error: 'Password is required' };
  }

  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long' };
  }

  return { valid: true, error: null };
}

