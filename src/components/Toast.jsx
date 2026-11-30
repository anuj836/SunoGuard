import React from 'react';
import { CheckCircle } from 'lucide-react';

export default function Toast({ message, visible }) {
  if (!visible) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] max-w-[440px] w-[90%] animate-bounce-in">
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-5 py-3.5 rounded-2xl shadow-2xl shadow-green-500/25 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
          <CheckCircle className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold">{message}</p>
      </div>
    </div>
  );
}
