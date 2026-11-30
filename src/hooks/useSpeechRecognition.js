import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Custom hook for Web Speech API recognition with:
 *  - 2.5s senior-friendly silence timeout (after speech starts)
 *  - Graceful final + interim merging so no spoken words are dropped
 *  - Web Audio API live waveform analyser (noiseSuppression, echoCancellation, autoGainControl)
 *  - Support for en-IN (English/Hinglish) and hi-IN (Hindi/Marathi)
 */
export default function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [confidence, setConfidence] = useState(1.0);
  const [analyzerNode, setAnalyzerNode] = useState(null);
  const [speechError, setSpeechError] = useState('');

  // Mutable refs to prevent stale closures inside Web Speech callbacks
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const flushTimerRef = useRef(null);
  const audioContextRef = useRef(null);
  const streamRef = useRef(null);
  const callbackRef = useRef(null);
  const finalTextRef = useRef('');
  const interimTextRef = useRef('');
  const confidenceRef = useRef(1.0);
  const hasSpokenRef = useRef(false);
  const finalizingRef = useRef(false);
  const deliveredRef = useRef(false);

  // ── Audio visualisation ───────────────────────────────
  const startAudioVisualization = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: true,
          echoCancellation: true,
          autoGainControl: true,
        },
      });
      // If listening already ended while awaiting getUserMedia, release immediately
      if (deliveredRef.current || !recognitionRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      audioContextRef.current = ctx;

      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      setAnalyzerNode(analyser);
    } catch (err) {
      // Do not fail speech recognition if waveform mic capture is busy/denied
      console.warn('Mic visualisation unavailable:', err);
    }
  }, []);

  const stopAudioVisualization = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioContextRef.current?.close().catch(() => {});
    audioContextRef.current = null;
    setAnalyzerNode(null);
  }, []);

  // ── Deliver combined result once ──────────────────────
  const finishAndDeliver = useCallback(() => {
    if (deliveredRef.current) return;
    deliveredRef.current = true;
    finalizingRef.current = false;

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }

    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      try {
        rec.onresult = null;
        rec.onend = null;
        rec.onerror = null;
        rec.abort();
      } catch {}
    }

    stopAudioVisualization();
    setIsListening(false);

    // Combine final + any unfinalized interim text so zero words are lost
    const combined = [finalTextRef.current, interimTextRef.current]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    setTranscript(combined);
    setInterimTranscript('');

    const conf = confidenceRef.current;
    callbackRef.current?.(combined || null, conf);
  }, [stopAudioVisualization]);

  // ── Graceful stop (flushes Chrome's pending interim -> final) ─
  const requestStop = useCallback(() => {
    if (deliveredRef.current || finalizingRef.current) return;
    finalizingRef.current = true;

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    const rec = recognitionRef.current;
    if (rec) {
      try {
        // stop() tells Chrome to finalize pending interim speech before firing onend
        rec.stop();
      } catch {
        finishAndDeliver();
        return;
      }
      // Safety timeout in case onend never fires
      flushTimerRef.current = setTimeout(() => {
        finishAndDeliver();
      }, 450);
    } else {
      finishAndDeliver();
    }
  }, [finishAndDeliver]);

  // ── Start listening ───────────────────────────────────
  const startListening = useCallback(
    (onFinalResult, lang = 'en-IN') => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setSpeechError('Voice recognition works best in Google Chrome or Microsoft Edge. You can still type or paste a message below.');
        return;
      }

      // Reset all state & refs
      deliveredRef.current = false;
      finalizingRef.current = false;
      hasSpokenRef.current = false;
      finalTextRef.current = '';
      interimTextRef.current = '';
      confidenceRef.current = 1.0;
      callbackRef.current = onFinalResult;
      setSpeechError('');

      const recognition = new SpeechRecognition();
      recognition.lang = lang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      // 2.5s silence timer once user has started speaking; 7s initial wait before first word
      const resetSilenceTimer = (ms = 2500) => {
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          requestStop();
        }, ms);
      };

      recognition.onspeechstart = () => {
        hasSpokenRef.current = true;
        resetSilenceTimer(2500);
      };

      recognition.onresult = (event) => {
        hasSpokenRef.current = true;
        let final = '';
        let interim = '';
        let bestConf = confidenceRef.current;

        for (let i = 0; i < event.results.length; i++) {
          const r = event.results[i];
          const text = r[0]?.transcript || '';
          if (r.isFinal) {
            final += text + ' ';
            // Only overwrite confidence when browser actually reports a positive value
            if (typeof r[0]?.confidence === 'number' && r[0].confidence > 0) {
              bestConf = r[0].confidence;
            }
          } else {
            interim += text;
          }
        }

        finalTextRef.current = final.trim();
        interimTextRef.current = interim.trim();
        confidenceRef.current = bestConf;

        setTranscript(finalTextRef.current);
        setInterimTranscript(interimTextRef.current);
        setConfidence(bestConf);

        // Wait 2.5 seconds of silence after the last recognized word
        if (!finalizingRef.current) {
          resetSilenceTimer(2500);
        }
      };

      recognition.onend = () => {
        finishAndDeliver();
      };

      recognition.onerror = (event) => {
        console.warn('SpeechRecognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechError('Microphone permission denied. Please allow mic access or paste your message.');
          finishAndDeliver();
          return;
        }
        if (event.error === 'audio-capture') {
          setSpeechError('No microphone found. Please connect a mic or paste your message.');
          finishAndDeliver();
          return;
        }
        if (event.error === 'network') {
          setSpeechError('Voice recognition needs internet in Chrome. Check connection or paste your message.');
          finishAndDeliver();
          return;
        }
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          finishAndDeliver();
        }
      };

      setTranscript('');
      setInterimTranscript('');
      setConfidence(1.0);
      setIsListening(true);

      try {
        recognition.start();
        startAudioVisualization();
        // Give user 7 seconds to start speaking, then 2.5s after their last word
        resetSilenceTimer(7000);
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
        setSpeechError('Could not start microphone. Please try again or paste text.');
        finishAndDeliver();
      }
    },
    [finishAndDeliver, requestStop, startAudioVisualization],
  );

  // ── Toggle (tap to start / tap to stop) ───────────────
  const toggleListening = useCallback(
    (onFinalResult, lang = 'en-IN') => {
      if (isListening) {
        callbackRef.current = onFinalResult;
        requestStop();
      } else {
        startListening(onFinalResult, lang);
      }
    },
    [isListening, requestStop, startListening],
  );

  // ── Cleanup on unmount ────────────────────────────────
  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
      stopAudioVisualization();
    };
  }, [stopAudioVisualization]);

  return {
    isListening,
    transcript,
    interimTranscript,
    confidence,
    analyzerNode,
    speechError,
    clearSpeechError: () => setSpeechError(''),
    toggleListening,
    stopListening: requestStop,
  };
}
