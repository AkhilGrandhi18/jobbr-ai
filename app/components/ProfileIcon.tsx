"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { User, LogOut } from "lucide-react";
import { isAuthenticated, getCurrentUser, signOut } from "@/lib/auth";
import { getUserProfile } from "@/lib/profile";

export default function ProfileIcon() {
  const router = useRouter();
  const [isAuthenticatedUser, setIsAuthenticatedUser] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    const checkAuth = async () => {
      const authenticated = await isAuthenticated();
      setIsAuthenticatedUser(authenticated);
      
      if (authenticated) {
        // Get user profile
        const { profile } = await getUserProfile();
        if (profile) {
          setProfilePicture(profile.profile_picture_url);
          setUserName(profile.name || "");
        } else {
          const user = await getCurrentUser();
          if (user) {
            setUserName(user.user_metadata?.name || user.email?.split('@')[0] || "User");
          }
        }
      }
    };
    checkAuth();
  }, []);

  const handleProfileClick = () => {
    router.push("/profile");
    setShowMenu(false);
  };

  const handleLogout = async () => {
    await signOut();
    router.push("/");
    setShowMenu(false);
  };

  if (!isAuthenticatedUser) {
    return null;
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-label="Profile menu"
      >
        {profilePicture ? (
          <Image
            src={profilePicture}
            alt="Profile"
            width={32}
            height={32}
            className="rounded-full object-cover border-2 border-indigo-500"
            unoptimized
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold">
            {userName.charAt(0).toUpperCase()}
          </div>
        )}
      </button>

      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
            <div className="p-4 border-b border-gray-200">
              <p className="text-sm font-semibold text-gray-900">{userName}</p>
            </div>
            <div className="py-1">
              <button
                onClick={handleProfileClick}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                View Profile
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

