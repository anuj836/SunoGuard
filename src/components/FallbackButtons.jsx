import React from 'react';
import { ShieldAlert, Link, KeyRound } from 'lucide-react';

const fallbackButtons = [
  {
    id: 'otp',
    label: 'Asked for OTP / PIN',
    Icon: KeyRound,
    text: 'The caller asked for my OTP or UPI PIN.',
    gradient: 'from-red-50 to-rose-50',
    border: 'border-red-200/60',
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    textColor: 'text-red-800',
  },
  {
    id: 'link',
    label: 'Sent a Suspicious Link',
    Icon: Link,
    text: 'I received a suspicious link or APK download request.',
    gradient: 'from-amber-50 to-orange-50',
    border: 'border-amber-200/60',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    textColor: 'text-amber-800',
  },
  {
    id: 'threat',
    label: 'Threatening Call (Police / Bank)',
    Icon: ShieldAlert,
    text: 'Someone claiming to be from police, CBI, or bank is threatening me with arrest or account freeze.',
    gradient: 'from-red-50 to-pink-50',
    border: 'border-red-200/60',
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    textColor: 'text-red-800',
  },
];

export default function FallbackButtons({ onSelect }) {
  return (
    <div className="mx-4 space-y-3 animate-fade-in">
      <div className="text-center mb-3 glass-card rounded-2xl p-4">
        <p className="text-lg text-gray-700 font-bold">🔇 Thoda shor aa raha hai</p>
        <p className="text-sm text-gray-400 mt-1">Aap neeche se choose karein kya hua:</p>
      </div>
      {fallbackButtons.map((btn, i) => {
        const Icon = btn.Icon;
        return (
          <button
            key={btn.id}
            onClick={() => onSelect(btn)}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl bg-gradient-to-r ${btn.gradient} border ${btn.border} font-semibold text-lg min-h-[60px] transition-all hover:shadow-md active:scale-[0.98] animate-fade-in`}
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className={`w-11 h-11 rounded-xl ${btn.iconBg} flex items-center justify-center flex-shrink-0`}>
              <Icon className={`w-5 h-5 ${btn.iconColor}`} />
            </div>
            <span className={btn.textColor}>{btn.label}</span>
          </button>
        );
      })}
    </div>
  );
}
