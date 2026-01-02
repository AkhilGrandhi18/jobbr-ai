"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Building2, TrendingUp, Users, BarChart3 } from "lucide-react";
import Header from "@/app/components/Header";

export default function InstitutionDashboard() {
  const router = useRouter();
  const [institution, setInstitution] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = typeof window !== "undefined" 
      ? localStorage.getItem("institutionSession")
      : null;

    if (!session) {
      router.push("/institution/login");
      return;
    }

    try {
      const institutionData = JSON.parse(session);
      setInstitution(institutionData);
    } catch (err) {
      console.error("Error parsing institution session:", err);
      router.push("/institution/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent mb-4"></div>
          <p className="text-gray-600 text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!institution) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-900">Institution Dashboard</h1>
          </div>
          <p className="text-gray-600">
            Welcome, {institution.institution_name}
          </p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-yellow-900 mb-2">Subscription Status: {institution.subscription_status}</h2>
          <p className="text-yellow-800">
            {institution.subscription_status === 'pending' 
              ? "Your subscription is pending. Please contact our team to complete payment processing."
              : "Your subscription is active. You can now access all features."}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-6 h-6 text-indigo-600" />
              <h3 className="text-lg font-semibold text-gray-900">Total Students</h3>
            </div>
            <p className="text-3xl font-bold text-indigo-600">0</p>
            <p className="text-sm text-gray-500 mt-2">Students registered with {institution.email_domain}</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">Average Score</h3>
            </div>
            <p className="text-3xl font-bold text-green-600">-</p>
            <p className="text-sm text-gray-500 mt-2">Across all student attempts</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="w-6 h-6 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Active Sessions</h3>
            </div>
            <p className="text-3xl font-bold text-purple-600">0</p>
            <p className="text-sm text-gray-500 mt-2">Currently in progress</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Student Analytics</h2>
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Dashboard features coming soon</p>
            <p className="text-gray-400 mt-2">
              Once your subscription is active, you&apos;ll be able to view detailed student analytics and performance metrics here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}



