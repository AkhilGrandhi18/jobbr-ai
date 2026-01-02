# Profile Feature Setup Guide

## Overview
The profile feature allows users to:
- Upload and manage profile pictures
- View their exam history
- See performance graphs over time
- Access their profile from any authenticated page

## Database Setup

### Step 1: Run Profile Schema SQL

1. Go to your **Supabase Dashboard**
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy and paste the entire contents of `supabase-profile-schema.sql`
5. Click **Run** (or press Ctrl+Enter)
6. Verify tables were created:
   - `user_profiles` table
   - `exam_results` table

### Step 2: Create Storage Bucket for Profile Pictures

1. In Supabase dashboard, go to **Storage**
2. Click **New bucket**
3. Name: `profiles`
4. **Public bucket**: Toggle ON (or configure RLS policies if private)
5. Click **Create bucket**

### Step 3: Configure Storage Policies (if bucket is private)

If you set the bucket to private, add these policies:

**Allow authenticated users to upload their own profile pictures:**
```sql
CREATE POLICY "Users can upload own profile pictures"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'profiles' AND (storage.foldername(name))[1] = auth.uid()::text);
```

**Allow authenticated users to view their own profile pictures:**
```sql
CREATE POLICY "Users can view own profile pictures"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'profiles' AND (storage.foldername(name))[1] = auth.uid()::text);
```

**Allow authenticated users to update their own profile pictures:**
```sql
CREATE POLICY "Users can update own profile pictures"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'profiles' AND (storage.foldername(name))[1] = auth.uid()::text);
```

## Install Dependencies

The profile feature requires the `recharts` library for performance graphs:

```bash
npm install
```

This will install `recharts` which was added to `package.json`.

## Features

### Profile Icon
- Appears in top-right corner of all authenticated pages
- Shows profile picture or user initial
- Click to open dropdown menu with:
  - View Profile
  - Logout

### Profile Page (`/profile`)
- **Profile Picture Upload**: Click camera icon to upload/change picture
- **User Information**: Displays name and email
- **Performance Graph**: Line chart showing exam scores over time
- **Exam History**: List of all previous exam attempts with:
  - Exam date
  - Overall score
  - Individual round scores (Written, Technical, Behavioral)
  - Feedback summary

## Data Flow

### When User Completes Interview:
1. Final feedback is generated
2. Exam result is automatically saved to `exam_results` table
3. Scores are calculated from individual round evaluations
4. Data includes:
   - Overall score (from final feedback)
   - Written score (average of aptitude, DSA, fundamentals)
   - Technical score (average of DSA, fundamentals, problem solving, communication)
   - Behavioral score (average of communication, behavioral, confidence, cultural fit)
   - Topics covered
   - Feedback summary

### Profile Picture Upload:
1. User selects image file
2. Image is validated (type and size)
3. Uploaded to Supabase Storage (`profiles` bucket)
4. URL stored in `user_profiles` table
5. Profile icon updates immediately

## Testing Checklist

- [ ] Database tables created (`user_profiles`, `exam_results`)
- [ ] Storage bucket `profiles` created
- [ ] Dependencies installed (`npm install`)
- [ ] Profile icon appears on authenticated pages
- [ ] Can navigate to profile page
- [ ] Can upload profile picture
- [ ] Profile picture displays correctly
- [ ] Exam results appear after completing interview
- [ ] Performance graph displays correctly
- [ ] Exam history shows all previous attempts

## Troubleshooting

### Profile icon not showing
- Check that user is authenticated
- Verify `isAuthenticated()` function works
- Check browser console for errors

### Profile picture upload fails
- Verify `profiles` bucket exists
- Check bucket is public or policies are configured
- Verify file size is under 5MB
- Check file is a valid image format

### Exam results not showing
- Verify `exam_results` table exists
- Check that exam results are being saved after final feedback
- Verify RLS policies allow user to see their own results
- Check browser console for errors

### Performance graph not displaying
- Verify `recharts` is installed
- Check that exam results exist
- Verify data format is correct

## Database Schema Details

### user_profiles Table
- `id`: UUID (primary key)
- `user_id`: UUID (references auth.users, unique)
- `name`: TEXT (user's name)
- `profile_picture_url`: TEXT (URL to image in storage)
- `created_at`: TIMESTAMP
- `updated_at`: TIMESTAMP

### exam_results Table
- `id`: UUID (primary key)
- `user_id`: UUID (references auth.users)
- `session_id`: UUID (references interview_sessions, nullable)
- `exam_date`: TIMESTAMP
- `overall_score`: INTEGER (0-100)
- `written_score`: INTEGER (nullable)
- `technical_score`: INTEGER (nullable)
- `behavioral_score`: INTEGER (nullable)
- `topics_covered`: JSONB
- `feedback_summary`: TEXT (nullable)
- `created_at`: TIMESTAMP

## Security Notes

- All RLS policies ensure users can only access their own data
- Profile pictures are stored per user in separate folders
- Exam results are filtered by `user_id`
- All operations require authentication



