import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp, Zap, Play } from 'lucide-react';
import demoScenarios from '../data/demoScenarios';

export default function DemoDrawer({ onRunScenario, simulateNoisy, onToggleNoisy }) {
  const [open, setOpen] = useState(false);
  const drawerRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        drawerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 60);
    }
  }, [open]);

  const verdictConfig = {
    RED: { dot: 'bg-red-500', badge: 'bg-red-100 text-red-700', cardBg: 'from-red-50/80 to-rose-50/60', border: 'border-red-200/50' },
    GREEN: { dot: 'bg-green-500', badge: 'bg-green-100 text-green-700', cardBg: 'from-green-50/80 to-emerald-50/60', border: 'border-green-200/50' },
    AMBER: { dot: 'bg-amber-500', badge: 'bg-amber-100 text-amber-700', cardBg: 'from-amber-50/80 to-yellow-50/60', border: 'border-amber-200/50' },
  };

  return (
    <div ref={drawerRef} className="glass border-t border-white/40">
      {/* Toggle bar */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-center gap-2 py-4 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-white/60 hover:bg-white/90 transition-colors min-h-[56px] cursor-pointer"
      >
        <Zap className="w-4 h-4 text-indigo-500" />
        Test Demo Scenarios
        {open ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
      </button>

      {/* Drawer content */}
      {open && (
        <div className="px-4 pb-5 space-y-2.5 animate-fade-in">
          {/* Noise toggle */}
          <label className="flex items-center gap-3 p-3.5 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100/80 border border-gray-200/50 cursor-pointer transition-all hover:shadow-sm">
            <div className="relative">
              <input
                type="checkbox"
                checked={simulateNoisy}
                onChange={(e) => onToggleNoisy(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-6 bg-gray-300 rounded-full peer-checked:bg-indigo-500 transition-colors" />
              <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
            </div>
            <span className="text-sm text-gray-600 font-medium">🔇 Simulate Noisy Room</span>
          </label>

          {/* Demo cards */}
          {demoScenarios.map((scenario) => {
            const config = verdictConfig[scenario.expectedVerdict];
            return (
              <button
                key={scenario.id}
                onClick={() => onRunScenario(scenario)}
                className={`w-full text-left p-4 rounded-2xl bg-gradient-to-r ${config.cardBg} border ${config.border} transition-all hover:shadow-md active:scale-[0.98] group`}
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  <span className="text-lg">{scenario.emoji}</span>
                  <span className="font-bold text-sm text-gray-800 flex-1">{scenario.label}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${config.badge}`}>
                    {scenario.expectedVerdict}
                  </span>
                  <Play className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                </div>
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{scenario.text}</p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
