"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { isAuthenticated, getCurrentUser } from "@/lib/auth";
import { getUserProfile, updateUserProfile, uploadProfilePicture, getUserExamResults, UserProfile, ExamResult } from "@/lib/profile";
import { Camera, User, Mail, Calendar, TrendingUp } from "lucide-react";
import Header from "@/app/components/Header";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [userEmail, setUserEmail] = useState<string>("");

  // Fetch user email
  useEffect(() => {
    const fetchEmail = async () => {
      const user = await getCurrentUser();
      if (user?.email) {
        setUserEmail(user.email);
      }
    };
    fetchEmail();
  }, []);

  useEffect(() => {
    const loadData = async () => {
      const authenticated = await isAuthenticated();
      if (!authenticated) {
        router.push("/auth");
        return;
      }

      try {
        const [profileResult, examResultsResult] = await Promise.all([
          getUserProfile(),
          getUserExamResults(),
        ]);

        if (profileResult.error) {
          setError(profileResult.error.message);
        } else {
          setProfile(profileResult.profile);
        }

        if (examResultsResult.error) {
          console.error("Error loading exam results:", examResultsResult.error);
        } else {
          setExamResults(examResultsResult.results);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const { url, error: uploadError } = await uploadProfilePicture(file);
      
      if (uploadError || !url) {
        setError(uploadError?.message || "Failed to upload image");
        setUploading(false);
        return;
      }

      const { error: updateError } = await updateUserProfile({
        profile_picture_url: url,
      });

      if (updateError) {
        setError(updateError.message);
      } else {
        // Update local state
        if (profile) {
          setProfile({ ...profile, profile_picture_url: url });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent mb-4"></div>
            <p className="text-gray-600 text-lg">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  const user = profile ? {
    name: profile.name || "User",
    email: userEmail,
  } : { name: "User", email: userEmail };

  // Prepare chart data
  const chartData = examResults.map((result, index) => ({
    name: `Exam ${examResults.length - index}`,
    date: new Date(result.exam_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: result.overall_score,
    written: result.written_score || 0,
    technical: result.technical_score || 0,
    behavioral: result.behavioral_score || 0,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Profile Section */}
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              {/* Profile Picture */}
              <div className="relative">
                {profile?.profile_picture_url ? (
                  <Image
                    src={profile.profile_picture_url}
                    alt="Profile"
                    width={128}
                    height={128}
                    className="rounded-full object-cover border-4 border-indigo-500"
                    unoptimized
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-indigo-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-indigo-500">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <label className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full cursor-pointer hover:bg-indigo-700 transition-colors">
                  <Camera className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                {uploading && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent"></div>
                  </div>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{user.name}</h2>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-600">
                    <User className="w-5 h-5" />
                    <span>{user.name}</span>
                  </div>
                  {user.email && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="w-5 h-5" />
                      <span>{user.email}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Performance Graph */}
          {examResults.length > 0 && (
            <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
                <h2 className="text-2xl font-bold text-gray-900">Performance Over Time</h2>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="score" stroke="#4F46E5" strokeWidth={2} name="Overall Score" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Exam Results List */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="w-6 h-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-gray-900">Exam History</h2>
            </div>

            {examResults.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No exam results yet.</p>
                <p className="text-gray-400 mt-2">Complete an interview simulation to see your results here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {examResults.map((result) => (
                  <div
                    key={result.id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-500">
                            {new Date(result.exam_date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div className="flex gap-4 mt-2">
                          {result.written_score !== null && (
                            <div>
                              <span className="text-xs text-gray-500">Written</span>
                              <p className="text-lg font-semibold text-blue-600">{result.written_score}%</p>
                            </div>
                          )}
                          {result.technical_score !== null && (
                            <div>
                              <span className="text-xs text-gray-500">Technical</span>
                              <p className="text-lg font-semibold text-purple-600">{result.technical_score}%</p>
                            </div>
                          )}
                          {result.behavioral_score !== null && (
                            <div>
                              <span className="text-xs text-gray-500">Behavioral</span>
                              <p className="text-lg font-semibold text-emerald-600">{result.behavioral_score}%</p>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-500">Overall Score</span>
                        <p className="text-3xl font-bold text-indigo-600">{result.overall_score}%</p>
                      </div>
                    </div>
                    {result.feedback_summary && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-sm text-gray-600">{result.feedback_summary}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

