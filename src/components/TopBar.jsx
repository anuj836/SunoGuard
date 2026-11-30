import React from 'react';
import { Shield, User, Clock } from 'lucide-react';

export default function TopBar({ familyContact, onOpenFamily, onOpenHistory }) {
  return (
    <div className="glass sticky top-0 z-30 border-b border-white/40">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg text-navy tracking-tight leading-none">SunoGuard</span>
            <span className="block text-[10px] text-gray-400 font-medium tracking-wider uppercase leading-none mt-0.5">Scam Checker</span>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Family badge */}
          <button
            onClick={onOpenFamily}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition-all text-sm font-semibold text-indigo-700 min-h-[44px] border border-indigo-100/60 shadow-sm"
            aria-label="Edit family contact"
          >
            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <span className="max-w-[80px] truncate">{familyContact?.name || 'Family'}</span>
          </button>

          {/* History */}
          <button
            onClick={onOpenHistory}
            className="w-11 h-11 rounded-full bg-gray-100/80 hover:bg-gray-200/80 transition-all flex items-center justify-center border border-gray-200/50 shadow-sm"
            aria-label="View history"
          >
            <Clock className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </div>
    </div>
  );
}
