// Voice synthesis service for SunoGuard
// Robust Web Speech API TTS with Chrome workarounds

let selectedVoice = null;
let voicesReady = false;
let voiceReadyPromise = null;

function pickVoice() {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return false;

  // Priority: hi-IN > mr-IN > en-IN > hi > en > any
  const priorities = ['hi-IN', 'mr-IN', 'en-IN', 'hi', 'en'];
  for (const code of priorities) {
    const v = voices.find((v) => v.lang === code || v.lang.startsWith(code + '-'));
    if (v) { selectedVoice = v; voicesReady = true; return true; }
  }
  selectedVoice = voices[0];
  voicesReady = true;
  return true;
}

// Ensure voices are loaded (Chrome loads them async)
function ensureVoices() {
  if (voicesReady) return Promise.resolve();
  if (voiceReadyPromise) return voiceReadyPromise;

  voiceReadyPromise = new Promise((resolve) => {
    // Try immediately
    if (pickVoice()) { resolve(); return; }

    // Listen for voiceschanged
    const onReady = () => {
      pickVoice();
      resolve();
    };
    window.speechSynthesis.addEventListener('voiceschanged', onReady, { once: true });

    // Safety timeout — resolve even if event never fires
    setTimeout(() => { pickVoice(); resolve(); }, 1500);
  });

  return voiceReadyPromise;
}

// Initialize
if (typeof window !== 'undefined' && window.speechSynthesis) {
  pickVoice();
  window.speechSynthesis.addEventListener('voiceschanged', pickVoice);
}

// Chrome bug: speechSynthesis pauses long utterances after ~15s.
// Workaround: periodically call resume() while speaking.
let resumeInterval = null;

function startResumeWorkaround() {
  stopResumeWorkaround();
  resumeInterval = setInterval(() => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    } else {
      stopResumeWorkaround();
    }
  }, 10000);
}

function stopResumeWorkaround() {
  if (resumeInterval) {
    clearInterval(resumeInterval);
    resumeInterval = null;
  }
}

/**
 * Speak text aloud. Returns a Promise that resolves when speech ends.
 * Handles Chrome quirks:
 *  - Waits for voices to load
 *  - Delays after cancel() to avoid swallowed utterances
 *  - Resumes periodically to prevent 15s cutoff
 */
export function speak(text, onEnd = null) {
  if (!window.speechSynthesis) { onEnd?.(); return; }

  // Cancel anything playing first
  window.speechSynthesis.cancel();
  stopResumeWorkaround();

  // Wait a tick after cancel — Chrome needs this
  const timer = setTimeout(async () => {
    await ensureVoices();

    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      utterance.lang = 'hi-IN';
    }
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onstart = () => startResumeWorkaround();

    utterance.onend = () => {
      stopResumeWorkaround();
      onEnd?.();
    };

    utterance.onerror = (e) => {
      // 'interrupted' and 'canceled' are expected when we cancel()
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        console.warn('Speech synthesis error:', e.error);
      }
      stopResumeWorkaround();
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }, 100);

  // Store timer so stopSpeaking can clear it
  speak._pendingTimer = timer;
}

/**
 * Stop any ongoing or pending speech
 */
export function stopSpeaking() {
  if (speak._pendingTimer) {
    clearTimeout(speak._pendingTimer);
    speak._pendingTimer = null;
  }
  stopResumeWorkaround();
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Pronounce 1930 helpline digit by digit
 */
export function pronounceHelpline() {
  return 'ek, nau, teen, shoonya';
}

/**
 * Build the spoken verdict message
 */
export function buildSpokenVerdict(result, familyName = 'Family Member') {
  const { verdict, reason, lang } = result;

  if (verdict === 'RED') {
    if (lang === 'mr')
      return `Savdhan! He pakka fraud aahe. ${reason} Tumhala ${familyName} la alert pathvaycha ka?`;
    if (lang === 'hi')
      return `Savdhaan ji! Yeh pakka fraud hai. ${reason} Kya aap ${familyName} ko alert bhejna chahte hain?`;
    return `Warning! This is a confirmed scam. ${reason} Would you like to alert ${familyName}?`;
  }

  if (verdict === 'AMBER') {
    if (lang === 'mr')
      return `Savdhan rahaa. ${reason} ${familyName} la vicharlyashivay kahi karu naka.`;
    if (lang === 'hi')
      return `Savdhaan rahiye ji. ${reason} ${familyName} se puchhe bina kuch mat kariye.`;
    return `Be careful. ${reason} Do not do anything without checking with ${familyName}.`;
  }

  // GREEN
  if (lang === 'mr')
    return `He safe vaatte. ${reason}`;
  if (lang === 'hi')
    return `Yeh safe lagta hai ji. ${reason}`;
  return `This appears safe. ${reason}`;
}
