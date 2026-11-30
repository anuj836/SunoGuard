import React, { useState } from 'react';
import { X, User, Phone, Save } from 'lucide-react';

export default function FamilyModal({ contact, onSave, onClose }) {
  const [name, setName] = useState(contact?.name || '');
  const [phone, setPhone] = useState(contact?.phone || '');

  const handleSave = () => {
    if (name.trim()) {
      onSave({ name: name.trim(), phone: phone.trim() });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl p-6 pb-8 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-navy">Family Contact</h2>
            <p className="text-sm text-gray-400 mt-0.5">Trusted person to alert</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 mb-2">
              <User className="w-4 h-4" /> Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 focus:outline-none text-lg min-h-[56px] transition-all"
              placeholder="Rohan (Beta)"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 mb-2">
              <Phone className="w-4 h-4" /> WhatsApp Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 focus:outline-none text-lg min-h-[56px] transition-all"
              placeholder="919876543210"
            />
          </div>

          <button
            onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl font-bold text-lg min-h-[56px] transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.97] mt-2"
          >
            <Save className="w-5 h-5" /> Save Contact
          </button>
        </div>
      </div>
    </div>
  );
}
