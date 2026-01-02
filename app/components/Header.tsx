"use client";

import ProfileIcon from "./ProfileIcon";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-indigo-600">Jobbr AI</h1>
          </div>
          <div className="flex items-center">
            <ProfileIcon />
          </div>
        </div>
      </div>
    </header>
  );
}



