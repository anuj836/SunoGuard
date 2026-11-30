import React from 'react';
import { ShieldCheck, AlertTriangle, Octagon, Volume2, MessageCircle, Phone } from 'lucide-react';

const verdictStyles = {
  RED: {
    bg: 'bg-gradient-to-br from-red-50 via-red-50 to-rose-100',
    glow: 'danger-glow',
    border: 'border-red-200/70',
    text: 'text-red-700',
    headline: 'High-Risk Scam',
    emoji: '🚨',
    Icon: Octagon,
    iconBg: 'bg-red-100',
    btnPrimary: 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-red-500/20',
    btnSecondary: 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-blue-500/20',
  },
  AMBER: {
    bg: 'bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50',
    glow: 'suspicious-glow',
    border: 'border-amber-200/70',
    text: 'text-amber-700',
    headline: 'Be Careful — Suspicious',
    emoji: '⚠️',
    Icon: AlertTriangle,
    iconBg: 'bg-amber-100',
    btnPrimary: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-amber-500/20',
    btnSecondary: 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 shadow-blue-500/20',
  },
  GREEN: {
    bg: 'bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50',
    glow: 'safe-glow',
    border: 'border-green-200/70',
    text: 'text-green-700',
    headline: 'Looks Safe',
    emoji: '✅',
    Icon: ShieldCheck,
    iconBg: 'bg-green-100',
    btnPrimary: '',
    btnSecondary: '',
  },
};

export default function VerdictCard({
  result,
  familyName,
  onReplay,
  onAlertFamily,
  onCallHelpline,
  showConfirmation,
  onConfirmAlert,
  onDenyAlert,
}) {
  if (!result) return null;

  const style = verdictStyles[result.verdict] || verdictStyles.GREEN;
  const Icon = style.Icon;

  return (
    <div className={`mx-4 rounded-2xl ${style.bg} ${style.glow} border ${style.border} p-5 animate-verdict`}>
      {/* Header row */}
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-12 h-12 rounded-xl ${style.iconBg} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-6 h-6 ${style.text}`} />
        </div>
        <div>
          <span className="text-xl">{style.emoji}</span>
          <h3 className={`text-xl font-bold ${style.text} leading-tight`}>{style.headline}</h3>
        </div>
      </div>

      {/* Reason in a subtle card */}
      <div className="bg-white/60 rounded-xl p-4 mb-4 border border-white/50">
        <p className="text-base text-gray-800 leading-relaxed">{result.reason}</p>
      </div>

      {/* Buttons */}
      <div className="space-y-2.5">
        {/* Replay */}
        <button
          onClick={onReplay}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl glass-card hover:bg-white/80 font-medium text-gray-600 min-h-[52px] transition-all"
        >
          <Volume2 className="w-5 h-5" /> Replay Voice 🔊
        </button>

        {/* Voice confirmation loop */}
        {showConfirmation && (result.verdict === 'RED' || result.verdict === 'AMBER') ? (
          <div className="bg-white/70 rounded-xl p-4 border border-white/50 animate-fade-in">
            <p className="text-base font-semibold text-gray-800 mb-3 text-center">
              {familyName} ko alert bhejein?
            </p>
            <div className="flex gap-2">
              <button
                onClick={onConfirmAlert}
                className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold min-h-[52px] transition-all shadow-lg shadow-blue-500/20 active:scale-[0.97]"
              >
                Haan / Yes ✓
              </button>
              <button
                onClick={onDenyAlert}
                className="flex-1 py-3.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold min-h-[52px] transition-all active:scale-[0.97]"
              >
                Nahi / No ✕
              </button>
            </div>
          </div>
        ) : (
          <>
            {(result.verdict === 'RED' || result.verdict === 'AMBER') && (
              <>
                <button
                  onClick={onAlertFamily}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl ${style.btnSecondary} text-white font-bold text-lg min-h-[56px] transition-all shadow-lg active:scale-[0.97]`}
                >
                  <MessageCircle className="w-5 h-5" /> Alert {familyName} on WhatsApp
                </button>
                <button
                  onClick={onCallHelpline}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl ${style.btnPrimary} text-white font-bold text-lg min-h-[56px] transition-all shadow-lg active:scale-[0.97]`}
                >
                  <Phone className="w-5 h-5" /> Call 1930 Cyber Helpline
                </button>
              </>
            )}
          </>
        )}
      </div>

      {/* Source */}
      {result.source && (
        <p className="text-xs text-gray-400 mt-4 text-center flex items-center justify-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
          {result.source === 'local' ? 'SunoGuard Local Engine' : `AI: ${result.source}`}
        </p>
      )}
    </div>
  );
}
