import React from 'react';
import { Shield, Sparkles } from 'lucide-react';

export default function WelcomePrompt({ onStart }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-pattern overflow-hidden">
      {/* Decorative floating blobs */}
      <div className="absolute top-[10%] left-[10%] w-48 h-48 bg-blue-400/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-[15%] right-[8%] w-56 h-56 bg-indigo-400/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute top-[45%] right-[20%] w-32 h-32 bg-pink-300/10 rounded-full blur-2xl animate-float" style={{ animationDelay: '4s' }} />

      <div className="text-center px-8 max-w-sm relative z-10 animate-fade-in">
        {/* Logo with animated glow ring */}
        <div className="relative mx-auto mb-8 w-28 h-28">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 blur-xl opacity-40 animate-pulse-slow" />
          <div className="relative w-28 h-28 rounded-3xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/30">
            <Shield className="w-14 h-14 text-white drop-shadow-lg" />
          </div>
          {/* Sparkle accents */}
          <div className="absolute -top-2 -right-2 w-6 h-6 text-amber-400 animate-float" style={{ animationDelay: '1s' }}>
            <Sparkles className="w-6 h-6" />
          </div>
        </div>

        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
          SunoGuard
        </h1>
        <p className="text-lg text-gray-500 font-medium mb-1">Voice-First Scam Checker</p>
        <p className="text-base text-gray-400 mb-10 leading-relaxed">
          Namaste! Koi bhi shak wala call ya message check karein — sirf bol ke ya paste karke.
        </p>

        <button
          onClick={onStart}
          className="group relative w-full overflow-hidden px-8 py-5 rounded-2xl font-bold text-lg min-h-[60px] text-white shadow-xl shadow-indigo-500/25 transition-all duration-300 active:scale-[0.97] hover:shadow-2xl hover:shadow-indigo-500/30"
        >
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 transition-all duration-300" />
          {/* Shimmer sweep on hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 shimmer-bg transition-opacity duration-300" />
          <span className="relative flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5" /> Shuru Karein / Start
          </span>
        </button>

        <p className="text-xs text-gray-300 mt-6">🇮🇳 Made for India's elders</p>
      </div>
    </div>
  );
}
