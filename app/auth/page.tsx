"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, signUp, isAuthenticated, getCurrentUser, resendConfirmationEmail } from "@/lib/auth";
import { motion } from "framer-motion";

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showConfirmationMessage, setShowConfirmationMessage] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Initialize auth page - no auto-redirect
  useEffect(() => {
    setCheckingAuth(false);

    // Check if user just confirmed email
    const confirmed = searchParams.get('confirmed');
    if (confirmed === 'true') {
      setError("");
      setShowConfirmationMessage(false);
      setIsLogin(true);
    }
  }, [searchParams]);

  const validateForm = (): boolean => {
    setError("");

    if (!email.trim()) {
      setError("Email is required");
      return false;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return false;
    }

    if (!password.trim()) {
      setError("Password is required");
      return false;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }

    if (!isLogin && !name.trim()) {
      setError("Name is required");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      if (isLogin) {
        // Sign in
        const { user, error: signInError, message } = await signIn(email.trim(), password);
        
        if (signInError) {
          if (signInError === 'EMAIL_NOT_CONFIRMED') {
            setError(message || 'Please check your email and click the confirmation link before signing in.');
            setShowConfirmationMessage(true);
          } else {
            setError(signInError);
            setShowConfirmationMessage(false);
          }
          setIsLoading(false);
          return;
        }

        if (user) {
          // Successfully signed in, redirect to setup
          router.push("/setup");
        }
      } else {
        // Sign up
        const { user, error: signUpError, needsConfirmation, message } = await signUp(
          email.trim(),
          password,
          name.trim()
        );

        if (signUpError) {
          setError(signUpError);
          setShowConfirmationMessage(false);
          setIsLoading(false);
          return;
        }

        if (needsConfirmation || !user) {
          // Email confirmation required
          setError("");
          setShowConfirmationMessage(true);
          setIsLoading(false);
          return;
        }

        if (user) {
          // Successfully signed up and confirmed, redirect to setup
          router.push("/setup");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError("");
    setShowConfirmationMessage(false);
    setName("");
    setEmail("");
    setPassword("");
  };

  const handleResendConfirmation = async () => {
    if (!email.trim()) {
      setError("Please enter your email address first");
      return;
    }

    setResendingEmail(true);
    setError("");
    
    const { error: resendError } = await resendConfirmationEmail(email.trim());
    
    if (resendError) {
      setError(resendError);
    } else {
      setError("");
      alert("Confirmation email sent! Please check your inbox.");
    }
    
    setResendingEmail(false);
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-lg shadow-lg p-8"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {isLogin ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="text-gray-600">
              {isLogin
                ? "Sign in to start your interview simulation"
                : "Sign up to get started with interview preparation"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-900 text-base placeholder-gray-500"
                  disabled={isLoading}
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-900 text-base placeholder-gray-500"
                disabled={isLoading}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-900 text-base placeholder-gray-500"
                disabled={isLoading}
                required
                minLength={6}
              />
              {!isLogin && (
                <p className="mt-2 text-xs text-gray-500">
                  Password must be at least 6 characters
                </p>
              )}
            </div>

            {showConfirmationMessage && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3 flex-1">
                    <h3 className="text-sm font-medium text-blue-800">
                      {isLogin ? "Email Not Confirmed" : "Check Your Email"}
                    </h3>
                    <div className="mt-2 text-sm text-blue-700">
                      <p>
                        {isLogin 
                          ? "Please check your email and click the confirmation link before signing in."
                          : "We've sent a confirmation email to your address. Please check your inbox and click the confirmation link to activate your account."}
                      </p>
                    </div>
                    {isLogin && (
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={handleResendConfirmation}
                          disabled={resendingEmail}
                          className="text-sm font-medium text-blue-800 hover:text-blue-900 underline disabled:opacity-50"
                        >
                          {resendingEmail ? "Sending..." : "Resend confirmation email"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {error && !showConfirmationMessage && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading
                ? isLogin
                  ? "Signing in..."
                  : "Creating account..."
                : isLogin
                ? "Sign In"
                : "Sign Up"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={toggleMode}
              className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
              disabled={isLoading}
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    }>
      <AuthForm />
    </Suspense>
  );
}
