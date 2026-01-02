# How to Disable Email Confirmation in Supabase

If you want to disable email confirmation for development/testing purposes, follow these steps:

## Option 1: Disable Email Confirmation (Recommended for Development)

1. Go to your **Supabase Dashboard**
2. Navigate to **Authentication** → **Settings**
3. Scroll down to **Email Auth** section
4. Find **"Enable email confirmations"** toggle
5. **Turn OFF** the toggle
6. Click **Save**

After this, users can sign up and immediately sign in without confirming their email.

## Option 2: Keep Email Confirmation Enabled (Recommended for Production)

If you want to keep email confirmation enabled (better for production), the updated code now:

- Shows a helpful message when email is not confirmed
- Provides a "Resend confirmation email" button
- Displays clear instructions to users

### How It Works Now:

1. **Sign Up Flow:**
   - User signs up → Receives confirmation email
   - User sees message: "Check your email and click the confirmation link"
   - After clicking link in email → Can sign in

2. **Sign In Flow:**
   - If user tries to sign in before confirming → Shows error with "Resend confirmation email" option
   - After confirming email → Can sign in successfully

## Testing Email Confirmation

If you keep email confirmation enabled:

1. Sign up with a test email
2. Check your email inbox (and spam folder)
3. Click the confirmation link in the email
4. You'll be redirected back to the auth page
5. Now you can sign in

## Email Templates

You can customize the confirmation email in Supabase:
1. Go to **Authentication** → **Email Templates**
2. Select **"Confirm signup"** template
3. Customize the email content
4. Save changes

## Troubleshooting

### Emails Not Being Sent
- Check Supabase dashboard → **Authentication** → **Settings** → **SMTP Settings**
- For development, Supabase uses their default SMTP
- For production, configure your own SMTP provider

### Confirmation Link Not Working
- Make sure the redirect URL in the code matches your domain
- Check Supabase dashboard → **Authentication** → **URL Configuration**
- Add your domain to **Site URL** and **Redirect URLs**

### Still Getting "Email Not Confirmed" Error
- Make sure you clicked the confirmation link in the email
- Check that email confirmation is actually disabled (if you chose Option 1)
- Try signing out and signing in again after confirmation

