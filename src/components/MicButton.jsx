import React from 'react';
import { Mic, MicOff } from 'lucide-react';

export default function MicButton({ isListening, onClick, disabled }) {
  return (
    <div className="flex flex-col items-center gap-4">
      {/* Outer container for rings */}
      <div className="relative">
        {/* Animated glow rings when listening */}
        {isListening && (
          <>
            <span className="absolute inset-[-16px] rounded-full bg-red-500/15 mic-ring-1" />
            <span className="absolute inset-[-16px] rounded-full bg-red-400/10 mic-ring-2" />
          </>
        )}

        {/* Static ambient glow when idle */}
        {!isListening && !disabled && (
          <div className="absolute inset-[-8px] rounded-full bg-gradient-to-br from-blue-400/20 to-indigo-400/20 blur-lg animate-pulse-slow" />
        )}

        <button
          onClick={onClick}
          disabled={disabled}
          className={`
            relative w-36 h-36 rounded-full flex items-center justify-center
            transition-all duration-300
            ${disabled ? 'bg-gray-300 cursor-not-allowed shadow-none' : ''}
            ${isListening
              ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-2xl shadow-red-500/30'
              : !disabled
                ? 'bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 text-white shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/40 active:scale-95'
                : ''
            }
          `}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
        >
          {/* Inner shine highlight */}
          <div className="absolute inset-[3px] rounded-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />

          {isListening
            ? <MicOff className="w-14 h-14 relative z-10 drop-shadow-md" />
            : <Mic className="w-14 h-14 relative z-10 drop-shadow-md" />
          }
        </button>
      </div>

      <div className="text-center">
        <span className={`text-lg font-bold ${isListening ? 'text-red-500' : 'text-gray-700'}`}>
          {isListening ? 'Sun raha hoon… 🎧' : 'Bolo / Speak'}
        </span>
        <p className="text-xs text-gray-400 mt-0.5">
          {isListening ? 'Tap to stop' : 'Tap once to start'}
        </p>
      </div>
    </div>
  );
}
