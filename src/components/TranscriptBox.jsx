import React from 'react';

export default function TranscriptBox({ text, isLive }) {
  if (!isLive && !text) return null;

  return (
    <div
      className={`mx-4 mt-3 p-4 rounded-2xl glass-card shadow-sm animate-fade-in border-2 ${
        isLive ? 'border-indigo-300/80 bg-white/85' : 'border-gray-200/70 bg-white/80'
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <p className={`text-xs font-bold tracking-wider uppercase ${isLive ? 'text-indigo-600' : 'text-gray-500'}`}>
          {isLive ? '🎙️ Listening (Live Voice-to-Text)' : '📝 You said'}
        </p>
        {isLive && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            LIVE
          </span>
        )}
      </div>

      {text ? (
        <p className="text-lg text-navy font-medium leading-relaxed break-words">
          {text}
          {isLive && (
            <span className="inline-block w-0.5 h-5 bg-indigo-500 ml-1 rounded-full animate-pulse align-middle" />
          )}
        </p>
      ) : (
        <p className="text-base text-gray-400 italic">
          Boliye... aap jo bolenge woh yahan dikhega (Speak now...)
        </p>
      )}
    </div>
  );
}
