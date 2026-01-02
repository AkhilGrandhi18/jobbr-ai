"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Building2, LogIn, Plus } from "lucide-react";

export default function SubscriptionDropdown() {
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showInstitutionSubmenu, setShowInstitutionSubmenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
        setShowInstitutionSubmenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleIndividualClick = () => {
    setShowDropdown(false);
    // Placeholder for individual subscription
    alert("Individual subscription coming soon!");
  };

  const handleInstitutionLogin = () => {
    setShowDropdown(false);
    router.push("/institution/login");
  };

  const handleInstitutionNew = () => {
    setShowDropdown(false);
    router.push("/institution/purchase");
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700 font-medium"
        aria-label="Subscription options"
      >
        <CreditCard className="w-5 h-5" />
        <span>Subscription</span>
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="py-1">
            <button
              onClick={handleIndividualClick}
              className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Individual</span>
              <span className="ml-auto text-xs text-gray-400">Coming Soon</span>
            </button>
            
            <div className="relative">
              <button
                onMouseEnter={() => setShowInstitutionSubmenu(true)}
                onMouseLeave={() => setShowInstitutionSubmenu(false)}
                className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                <span>Institution</span>
                <span className="ml-auto">›</span>
              </button>

              {showInstitutionSubmenu && (
                <div
                  onMouseEnter={() => setShowInstitutionSubmenu(true)}
                  onMouseLeave={() => setShowInstitutionSubmenu(false)}
                  className="absolute left-full top-0 ml-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200"
                >
                  <button
                    onClick={handleInstitutionLogin}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login</span>
                  </button>
                  <button
                    onClick={handleInstitutionNew}
                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



