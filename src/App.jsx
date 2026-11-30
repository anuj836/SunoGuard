import React, { useState, useCallback, useRef, useEffect } from 'react';
import TopBar from './components/TopBar';
import MicButton from './components/MicButton';
import Waveform from './components/Waveform';
import TranscriptBox from './components/TranscriptBox';
import VerdictCard from './components/VerdictCard';
import FallbackButtons from './components/FallbackButtons';
import LoadingWave from './components/LoadingWave';
import DemoDrawer from './components/DemoDrawer';
import UploadSheet from './components/UploadSheet';
import FamilyModal from './components/FamilyModal';
import HistoryPanel from './components/HistoryPanel';
import WelcomePrompt from './components/WelcomePrompt';
import Toast from './components/Toast';

import useSpeechRecognition from './hooks/useSpeechRecognition';
import { analyzeScam } from './services/scamAnalyzer';
import { speak, buildSpokenVerdict, stopSpeaking } from './services/voiceSynthesis';
import { getFamilyContact, saveFamilyContact, getHistory, addToHistory, clearHistory } from './services/storage';

import { FileText, AlertTriangle, X } from 'lucide-react';

export default function App() {
  // ── State ──────────────────────────────────────────────
  const [welcomed, setWelcomed] = useState(false);
  const [familyContact, setFamilyContact] = useState(getFamilyContact);
  const [showFamilyModal, setShowFamilyModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showUploadSheet, setShowUploadSheet] = useState(false);
  const [history, setHistory] = useState(getHistory);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [inputText, setInputText] = useState('');
  const [showFallback, setShowFallback] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [simulateNoisy, setSimulateNoisy] = useState(false);

  const [toast, setToast] = useState({ visible: false, message: '' });
  const [confirmListening, setConfirmListening] = useState(false);
  const [lastTranscript, setLastTranscript] = useState(''); // persists after listening stops
  const [speechLang, setSpeechLang] = useState('en-IN');

  const mainRef = useRef(null);
  const confirmRecRef = useRef(null);

  const {
    isListening,
    transcript,
    interimTranscript,
    confidence,
    analyzerNode,
    speechError,
    clearSpeechError,
    toggleListening,
  } = useSpeechRecognition();

  // ── Helpers ────────────────────────────────────────────

  const showToast = useCallback((message) => {
    setToast({ visible: true, message });
    setTimeout(() => setToast({ visible: false, message: '' }), 4000);
  }, []);

  // Scroll the main area to bottom
  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      mainRef.current?.scrollTo({ top: mainRef.current.scrollHeight, behavior: 'smooth' });
    }, 250);
  }, []);

  // ── Run analysis on text ───────────────────────────────
  const runAnalysis = useCallback(
    async (text, directResult = null) => {
      if (!text || text.trim().length === 0) return;

      setIsAnalyzing(true);
      setShowFallback(false);
      setResult(null);
      setInputText(text);

      // Speak acknowledgment
      speak('Ek second rukiye, main check kar raha hoon...');

      // Analyze
      let analysisResult;
      if (directResult) {
        analysisResult = directResult;
      } else {
        analysisResult = await analyzeScam(text);
      }

      setResult(analysisResult);
      setIsAnalyzing(false);

      // Build spoken verdict and speak it (stopSpeaking first to cancel ack)
      const spokenText = buildSpokenVerdict(analysisResult, familyContact.name);
      stopSpeaking();
      // speak() internally waits 100ms after cancel, so just call it
      speak(spokenText);

      // Show yes/no confirmation for RED or AMBER
      if (analysisResult.verdict === 'RED' || analysisResult.verdict === 'AMBER') {
        setShowConfirmation(true);
      }

      // Add to history
      const newHistory = addToHistory({
        text: text.substring(0, 200),
        verdict: analysisResult.verdict,
        reason: analysisResult.reason,
        category: analysisResult.category,
        source: analysisResult.source,
      });
      setHistory(newHistory);

      scrollToBottom();
    },
    [familyContact, scrollToBottom],
  );

  // ── Handle speech recognition result ───────────────────
  const handleSpeechResult = useCallback(
    (text, conf) => {
      // Save the transcript so it stays visible after listening stops
      if (text) setLastTranscript(text);

      // Noisy / low-confidence path
      if (simulateNoisy || (!text && conf < 0.7) || (text && text.split(' ').length <= 1 && conf < 0.7)) {
        setShowFallback(true);
        speak('Thoda shor aa raha hai — kya saamne wala OTP, PIN, ya paise maang raha hai?');
        return;
      }

      // Nothing heard
      if (!text || text.trim().length === 0) {
        setShowFallback(true);
        speak('Mujhe kuch sunaai nahi diya. Neeche se choose karein kya hua.');
        return;
      }

      runAnalysis(text);
    },
    [simulateNoisy, runAnalysis],
  );

  // ── Mic toggle ─────────────────────────────────────────
  const handleMicToggle = useCallback(() => {
    clearSpeechError();
    if (!isListening) {
      // Starting fresh — clear previous results and stale text
      setResult(null);
      setShowFallback(false);
      setShowConfirmation(false);
      setLastTranscript('');
      setInputText('');
      stopSpeaking();
    }
    toggleListening(handleSpeechResult, speechLang);
  }, [isListening, toggleListening, handleSpeechResult, speechLang, clearSpeechError]);

  // ── Fallback button tap ────────────────────────────────
  const handleFallbackSelect = useCallback(
    (btn) => {
      clearSpeechError();
      setShowFallback(false);
      runAnalysis(btn.text);
    },
    [runAnalysis, clearSpeechError],
  );

  // ── Demo scenario ─────────────────────────────────────
  const handleDemoScenario = useCallback(
    (scenario) => {
      clearSpeechError();
      setResult(null);
      setShowFallback(false);
      setShowConfirmation(false);
      setLastTranscript('');
      stopSpeaking();

      if (simulateNoisy) {
        setShowFallback(true);
        setInputText(scenario.text);
        speak('Thoda shor aa raha hai — kya saamne wala OTP, PIN, ya paise maang raha hai?');
      } else {
        runAnalysis(scenario.text);
      }
    },
    [simulateNoisy, runAnalysis, clearSpeechError],
  );

  // ── Upload / paste text ────────────────────────────────
  const handleUploadText = useCallback(
    (text, directResult = null) => {
      clearSpeechError();
      setResult(null);
      setShowFallback(false);
      setShowConfirmation(false);
      setLastTranscript('');
      stopSpeaking();
      runAnalysis(text, directResult);
    },
    [runAnalysis, clearSpeechError],
  );

  // ── Alert family ───────────────────────────────────────
  const handleAlertFamily = useCallback(() => {
    const phone = familyContact.phone || '919876543210';
    const message = encodeURIComponent(
      `🚨 SunoGuard Alert: ${familyContact.name || 'Aapke family member'} ko ek shak-wala message/call aaya hai. Please check on them.\n\nMessage: "${inputText?.substring(0, 150)}..."\n\nVerdict: ${result?.verdict}`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    showToast(`✅ ${familyContact.name} ko WhatsApp alert bheja gaya!`);
    speak(`Maine aapke ${familyContact.name} ko message bhej diya hai, aap chinta mat kijiye.`);
    setShowConfirmation(false);
  }, [familyContact, inputText, result, showToast]);

  const handleConfirmAlert = useCallback(() => handleAlertFamily(), [handleAlertFamily]);

  const handleDenyAlert = useCallback(() => {
    setShowConfirmation(false);
    speak('Theek hai ji. Zaroorat padne pe family ko zaroor batayiye.');
  }, []);

  // ── Replay voice ───────────────────────────────────────
  const handleReplay = useCallback(() => {
    if (result) {
      stopSpeaking();
      const spokenText = buildSpokenVerdict(result, familyContact.name);
      speak(spokenText);
    }
  }, [result, familyContact]);

  // ── Call helpline ──────────────────────────────────────
  const handleCallHelpline = useCallback(() => {
    window.open('tel:1930', '_self');
    speak('Cyber helpline number hai — ek, nau, teen, shoonya. Abhi call karein.');
  }, []);

  // ── Family contact CRUD ────────────────────────────────
  const handleSaveFamily = useCallback((contact) => {
    saveFamilyContact(contact);
    setFamilyContact(contact);
  }, []);

  const handleClearHistory = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  // ── Welcome ────────────────────────────────────────────
  const handleWelcome = useCallback(() => {
    setWelcomed(true);
    // Small delay so the browser counts this as a user-gesture-triggered speech
    setTimeout(() => {
      speak('Namaste, main SunoGuard hoon. Boliye, kaunsa message ya call check karna hai?');
    }, 200);
  }, []);

  // ── Voice confirmation loop (yes/no after verdict) ────
  useEffect(() => {
    if (!showConfirmation || !result) return;
    if (result.verdict !== 'RED' && result.verdict !== 'AMBER') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    // Wait for the verdict to finish speaking (~3s), then listen 5s for yes/no
    const startDelay = setTimeout(() => {
      // Don't start if confirmation was already dismissed
      if (!showConfirmation) return;

      const rec = new SpeechRecognition();
      rec.lang = 'hi-IN';
      rec.continuous = false;
      rec.interimResults = false;
      confirmRecRef.current = rec;

      rec.onresult = (event) => {
        const heard = (event.results[0]?.[0]?.transcript || '').toLowerCase();
        if (/\b(haan|ha+n|yes|haji|bhej\s*do|send|kar\s*do)\b/.test(heard)) {
          handleConfirmAlert();
        } else if (/\b(nahi|no|nhi|mat|cancel|band)\b/.test(heard)) {
          handleDenyAlert();
        }
      };

      rec.onerror = () => setConfirmListening(false);
      rec.onend = () => setConfirmListening(false);

      try {
        rec.start();
        setConfirmListening(true);
      } catch (e) {
        console.warn('Confirmation listener failed to start:', e);
      }

      // Auto-stop after 6s
      setTimeout(() => {
        try { rec.stop(); } catch {}
        confirmRecRef.current = null;
        setConfirmListening(false);
      }, 6000);
    }, 3500);

    return () => {
      clearTimeout(startDelay);
      if (confirmRecRef.current) {
        try { confirmRecRef.current.stop(); } catch {}
        confirmRecRef.current = null;
      }
      setConfirmListening(false);
    };
  }, [showConfirmation, result, handleConfirmAlert, handleDenyAlert]);

  // ── Render ─────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-pattern flex justify-center">
      <div className="w-full max-w-[480px] bg-pattern min-h-screen flex flex-col relative sm:shadow-2xl sm:border-x sm:border-gray-200/60">

        {/* Welcome overlay */}
        {!welcomed && <WelcomePrompt onStart={handleWelcome} />}

        {/* Toast */}
        <Toast {...toast} />

        {/* Top bar */}
        <TopBar
          familyContact={familyContact}
          onOpenFamily={() => setShowFamilyModal(true)}
          onOpenHistory={() => setShowHistory(true)}
        />

        {/* Main scrollable area */}
        <div ref={mainRef} className="flex-1 overflow-y-auto pb-4">

          {/* Mic section */}
          <div className="flex flex-col items-center pt-8 pb-4">
            <MicButton
              isListening={isListening}
              onClick={handleMicToggle}
              disabled={isAnalyzing}
            />

            {/* Voice language selector pill */}
            {!isListening && (
              <div className="mt-4 inline-flex items-center p-1 rounded-full bg-white/80 border border-gray-200/80 shadow-sm">
                <button
                  type="button"
                  onClick={() => setSpeechLang('en-IN')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    speechLang === 'en-IN'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  English / Hinglish
                </button>
                <button
                  type="button"
                  onClick={() => setSpeechLang('hi-IN')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    speechLang === 'hi-IN'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  हिन्दी (Hindi)
                </button>
              </div>
            )}
          </div>

          {/* Speech error banner */}
          {speechError && (
            <div
              role="alert"
              className="mx-4 mb-3 flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 shadow-sm animate-fade-in"
            >
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm font-medium flex-1 leading-snug">{speechError}</p>
              <button
                type="button"
                onClick={clearSpeechError}
                aria-label="Dismiss voice error"
                className="p-1 rounded-lg hover:bg-amber-200/60 text-amber-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Waveform */}
          <Waveform isActive={isListening} analyzerNode={analyzerNode} />

          {/* Transcript */}
          {(() => {
            let displayText = '';
            let isLive = false;

            if (isListening) {
              // While listening: show accumulated final + current interim
              const parts = [];
              if (transcript) parts.push(transcript);
              if (interimTranscript) parts.push(interimTranscript);
              displayText = parts.join(' ');
              isLive = true;
            } else if (inputText) {
              // After analysis started: show the analyzed text
              displayText = inputText;
            } else if (lastTranscript) {
              // Between listening stop and analysis start
              displayText = lastTranscript;
            }

            return (isLive || displayText) ? (
              <TranscriptBox text={displayText} isLive={isLive} />
            ) : null;
          })()}

          {/* Upload button */}
          {!isListening && !isAnalyzing && (
            <div className="px-4 mt-4">
              <button
                onClick={() => setShowUploadSheet(true)}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 text-gray-600 hover:text-blue-700 font-medium text-base min-h-[56px] transition-colors"
              >
                <FileText className="w-5 h-5" /> Upload Screenshot / Paste SMS
              </button>
            </div>
          )}

          {/* Loading wave */}
          {isAnalyzing && <LoadingWave />}

          {/* Fallback buttons */}
          {showFallback && !isAnalyzing && (
            <div className="mt-4">
              <FallbackButtons onSelect={handleFallbackSelect} />
            </div>
          )}

          {/* Verdict card */}
          {result && !isAnalyzing && (
            <div className="mt-4">
              <VerdictCard
                result={result}
                familyName={familyContact.name}
                onReplay={handleReplay}
                onAlertFamily={handleAlertFamily}
                onCallHelpline={handleCallHelpline}
                showConfirmation={showConfirmation}
                onConfirmAlert={handleConfirmAlert}
                onDenyAlert={handleDenyAlert}
              />
              {confirmListening && showConfirmation && (
                <p className="text-center text-sm text-blue-500 mt-2 animate-pulse">
                  🎙️ Listening for "Haan" or "Nahi"...
                </p>
              )}
            </div>
          )}

          <div className="h-4" />
        </div>

        {/* Demo drawer */}
        <DemoDrawer
          onRunScenario={handleDemoScenario}
          simulateNoisy={simulateNoisy}
          onToggleNoisy={setSimulateNoisy}
        />

        {/* Modals */}
        {showFamilyModal && (
          <FamilyModal
            contact={familyContact}
            onSave={handleSaveFamily}
            onClose={() => setShowFamilyModal(false)}
          />
        )}
        {showHistory && (
          <HistoryPanel
            history={history}
            onClose={() => setShowHistory(false)}
            onClear={handleClearHistory}
          />
        )}
        {showUploadSheet && (
          <UploadSheet
            onAnalyzeText={handleUploadText}
            onClose={() => setShowUploadSheet(false)}
          />
        )}
      </div>
    </div>
  );
}
