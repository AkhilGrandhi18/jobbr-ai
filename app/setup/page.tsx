"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createSession, uploadResume, generateSessionId } from "@/lib/supabaseStorage";
import { isAuthenticated, getCurrentUser } from "@/lib/auth";
import Header from "@/app/components/Header";

export default function SetupPage() {
  const router = useRouter();
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<"fresher" | "1 year" | "2 years" | "">("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      const authenticated = await isAuthenticated();
      if (!authenticated) {
        // Not authenticated, redirect to auth page
        router.push("/auth");
      } else {
        setCheckingAuth(false);
      }
    };
    checkAuth();
  }, [router]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === "application/pdf" || file.type.includes("wordprocessingml")) {
        setResumeFile(file);
        setError("");
      } else {
        setError("Please upload a PDF or DOC file");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resumeFile || !jobDescription.trim() || !experienceLevel) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Get current user's email
      const user = await getCurrentUser();
      const userEmail = user?.email || null;

      // Generate session ID first
      const sessionId = generateSessionId();
      
      // Upload resume to Supabase Storage
      const { url: resumeUrl, error: uploadError } = await uploadResume(resumeFile, sessionId);
      
      if (uploadError || !resumeUrl) {
        throw new Error(uploadError?.message || "Failed to upload resume");
      }

      // Parse resume text using the API (we'll pass the URL, but API might need base64)
      // For now, we'll create the session and parse resume later when needed
      let resumeText = "";
      try {
        // Convert file to base64 for parsing (API still expects base64)
        const reader = new FileReader();
        const base64File = await new Promise<string>((resolve, reject) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(resumeFile);
        });

        const parseResponse = await fetch("/api/parse-resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            base64File,
            mimeType: resumeFile.type,
          }),
        });

        if (parseResponse.ok) {
          const parseResult = await parseResponse.json();
          resumeText = parseResult.resumeText || "";
        }
      } catch (parseErr) {
        console.warn("Failed to parse resume text:", parseErr);
        // Continue without resume text - it can be parsed later
      }

      // Create session in Supabase
      const { sessionId: createdSessionId, error: createError } = await createSession({
        resumeText,
        resumeUrl,
        jobDescription: jobDescription.trim(),
        experienceLevel,
        userEmail: userEmail || undefined,
      });

      if (createError || !createdSessionId) {
        throw new Error(createError?.message || "Failed to create session");
      }

      // Store session ID in sessionStorage
      if (typeof window !== "undefined") {
        sessionStorage.setItem("interviewSessionId", createdSessionId);
      }
      
      // Navigate to interview selection
      router.push("/interview/select");
    } catch (err) {
      console.error("Error in setup:", err);
      setError(err instanceof Error ? err.message : "Failed to process resume. Please try again.");
      setIsLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent mb-4"></div>
          <p className="text-gray-600 text-lg">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      <div className="py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Setup Your Interview
          </h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="resume-upload" className="block text-sm font-medium text-gray-700 mb-2">
                Upload Resume (PDF or DOC)
              </label>
              <input
                id="resume-upload"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                aria-label="Upload Resume PDF or DOC file"
                title="Upload Resume PDF or DOC file"
                required
              />
              {resumeFile && (
                <p className="mt-2 text-sm text-gray-700 font-medium">
                  Selected: {resumeFile.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="job-description" className="block text-sm font-medium text-gray-700 mb-2">
                Job Description or Role
              </label>
              <textarea
                id="job-description"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description or describe the role you're applying for..."
                className="w-full px-4 py-3 border-2 border-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-900 text-base placeholder-gray-500 resize-none"
                rows={6}
                required
              />
            </div>

            <div>
              <label htmlFor="experience-level" className="block text-sm font-medium text-gray-700 mb-2">
                Experience Level
              </label>
              <select
                id="experience-level"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as any)}
                className="w-full px-4 py-3 border-2 border-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-900 text-base"
                aria-label="Select experience level"
                title="Select experience level"
                required
              >
                <option value="">Select experience level</option>
                <option value="fresher">Fresher</option>
                <option value="1 year">1 year</option>
                <option value="2 years">2 years</option>
              </select>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Processing..." : "Continue to Interview"}
            </button>
          </form>

          <p className="mt-6 text-xs text-gray-600 text-center font-medium">
            Your resume is used only for this session and deleted after feedback is generated.
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}


