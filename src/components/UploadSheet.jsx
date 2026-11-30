import React, { useState, useRef } from 'react';
import { Image, FileText, X, Loader2, Camera } from 'lucide-react';

export default function UploadSheet({ onAnalyzeText, onClose }) {
  const [pastedText, setPastedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrStatus, setOcrStatus] = useState('');
  const fileInputRef = useRef(null);

  const handlePasteSubmit = () => {
    if (pastedText.trim()) {
      onAnalyzeText(pastedText.trim());
      onClose();
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('text/')) {
      const text = await file.text();
      onAnalyzeText(text);
      onClose();
      return;
    }

    if (file.type.startsWith('image/')) {
      setIsProcessing(true);
      setOcrStatus('Loading OCR engine...');

      try {
        const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (geminiKey) {
          setOcrStatus('Analyzing with AI...');
          const reader = new FileReader();
          const base64 = await new Promise((resolve) => {
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.readAsDataURL(file);
          });

          const { tryGeminiScreenshot } = await import('../services/scamAnalyzer.js');
          const result = await tryGeminiScreenshot(base64, file.type);
          if (result) {
            setIsProcessing(false);
            onAnalyzeText(`[SCREENSHOT_ANALYSIS] ${result.reason}`, result);
            onClose();
            return;
          }
        }

        setOcrStatus('Reading text from image...');
        const { createWorker } = await import('tesseract.js');
        const worker = await createWorker('eng+hin');
        const { data: { text } } = await worker.recognize(file);
        await worker.terminate();

        if (text.trim()) {
          setIsProcessing(false);
          onAnalyzeText(text.trim());
          onClose();
        } else {
          setOcrStatus('Could not read text. Please paste the text instead.');
          setIsProcessing(false);
        }
      } catch (err) {
        console.error('OCR failed:', err);
        setOcrStatus('Could not read image. Please paste the text instead.');
        setIsProcessing(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl p-6 pb-8 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-navy">Check Message</h2>
            <p className="text-sm text-gray-400 mt-0.5">Upload screenshot or paste text</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {isProcessing ? (
          <div className="text-center py-12">
            <div className="relative mx-auto w-16 h-16 mb-4">
              <div className="absolute inset-0 rounded-full bg-indigo-100 animate-ping" />
              <div className="relative w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              </div>
            </div>
            <p className="text-gray-600 font-medium">{ocrStatus}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Upload screenshot */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-3 px-5 py-5 rounded-2xl border-2 border-dashed border-indigo-200 hover:border-indigo-400 bg-gradient-to-br from-indigo-50/50 to-blue-50/50 hover:from-indigo-50 hover:to-blue-50 transition-all min-h-[56px] group"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-100 group-hover:bg-indigo-200 flex items-center justify-center transition-colors">
                <Camera className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="text-left">
                <span className="font-semibold text-gray-700 block text-base">Upload Screenshot</span>
                <span className="text-xs text-gray-400">JPG, PNG from gallery</span>
              </div>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />

            <div className="flex items-center gap-3 px-2">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
              <span className="text-xs text-gray-300 font-medium">OR</span>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
            </div>

            {/* Paste area */}
            <textarea
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              rows={4}
              className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 focus:outline-none text-lg resize-none transition-all"
              placeholder="Paste SMS / WhatsApp message here..."
            />

            {ocrStatus && <p className="text-sm text-amber-600 font-medium">{ocrStatus}</p>}

            <button
              onClick={handlePasteSubmit}
              disabled={!pastedText.trim()}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg min-h-[56px] transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.97]"
            >
              <FileText className="w-5 h-5" /> Check This Message
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
