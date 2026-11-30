import React from 'react';
import { X, ShieldCheck, AlertTriangle, ShieldAlert, Trash2 } from 'lucide-react';

const verdictConfig = {
  RED: { icon: ShieldAlert, gradient: 'from-red-50 to-rose-50', text: 'text-red-700', iconBg: 'bg-red-100', label: 'High-Risk Scam', border: 'border-red-200/50' },
  AMBER: { icon: AlertTriangle, gradient: 'from-amber-50 to-orange-50', text: 'text-amber-700', iconBg: 'bg-amber-100', label: 'Suspicious', border: 'border-amber-200/50' },
  GREEN: { icon: ShieldCheck, gradient: 'from-green-50 to-emerald-50', text: 'text-green-700', iconBg: 'bg-green-100', label: 'Safe', border: 'border-green-200/50' },
};

export default function HistoryPanel({ history, onClose, onClear }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl shadow-2xl animate-slide-up max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-navy">Check History</h2>
            <p className="text-sm text-gray-400 mt-0.5">{history.length} checks recorded</p>
          </div>
          <div className="flex gap-2">
            {history.length > 0 && (
              <button onClick={onClear} className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center hover:bg-red-100 transition-colors" title="Clear all">
                <Trash2 className="w-4 h-4 text-red-400" />
              </button>
            )}
            <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-4 space-y-2.5">
          {history.length === 0 ? (
            <div className="text-center py-14">
              <div className="text-4xl mb-3">🛡️</div>
              <p className="text-gray-400 font-medium">No checks yet</p>
              <p className="text-sm text-gray-300 mt-1">Tap "Bolo / Speak" to start!</p>
            </div>
          ) : (
            history.map((item, i) => {
              const config = verdictConfig[item.verdict] || verdictConfig.GREEN;
              const Icon = config.icon;
              return (
                <div key={item.id} className={`bg-gradient-to-r ${config.gradient} rounded-xl p-4 border ${config.border} animate-fade-in`} style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-lg ${config.iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      <Icon className={`w-4 h-4 ${config.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-bold text-sm ${config.text}`}>{config.label}</span>
                        <span className="text-[10px] text-gray-400 flex-shrink-0">{item.timestamp}</span>
                      </div>
                      <p className="text-sm text-gray-700 mt-1 line-clamp-2">{item.text}</p>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-1">{item.reason}</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
