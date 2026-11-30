import React from 'react';

export default function LoadingWave() {
  const bars = [0, 1, 2, 3, 4, 5, 6];
  const heights = ['h-4', 'h-7', 'h-10', 'h-12', 'h-10', 'h-7', 'h-4'];
  const colors = [
    'from-blue-400 to-indigo-400',
    'from-blue-400 to-indigo-500',
    'from-indigo-400 to-purple-500',
    'from-indigo-500 to-purple-600',
    'from-indigo-400 to-purple-500',
    'from-blue-400 to-indigo-500',
    'from-blue-400 to-indigo-400',
  ];

  return (
    <div className="mx-4 flex flex-col items-center gap-4 py-8 animate-fade-in">
      <div className="flex items-end gap-1.5">
        {bars.map((i) => (
          <div
            key={i}
            className={`w-2 ${heights[i]} bg-gradient-to-t ${colors[i]} rounded-full animate-waveform`}
            style={{ animationDelay: `${i * 0.1}s` }}
          />
        ))}
      </div>
      <div className="text-center">
        <p className="text-base text-gray-600 font-semibold">
          Ek second rukiye... 🔍
        </p>
        <p className="text-sm text-gray-400 mt-0.5">Checking for scam patterns</p>
      </div>
    </div>
  );
}
