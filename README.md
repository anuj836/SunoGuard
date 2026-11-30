# 🛡️ SunoGuard — Voice-First Scam Checker for Senior Citizens

SunoGuard is a mobile-first web application that helps senior citizens (60+) in India check suspicious calls, messages, and SMS for scam indicators using voice-first interaction.

## Features

- **Voice-First Design**: One-tap "Bolo / Speak" button with 2.5-second senior-friendly pause timer
- **Multilingual Support**: Responds in Hindi/Hinglish, Marathi-English, or English matching the user's language
- **Hybrid Scam Analysis**: Local Indian scam classification engine (always works) + optional AI APIs (Gemini / Groq)
- **Screenshot & SMS Upload**: Upload screenshots (with OCR via Tesseract.js) or paste SMS/WhatsApp messages
- **Family Alert System**: One-tap WhatsApp alert to trusted family member
- **Noise Fallback**: Smart fallback buttons when audio is unclear
- **Senior-Friendly UI**: Large fonts (20px+), high-contrast colors, 56px touch targets, zero nested menus

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app opens at `http://localhost:5173`.

## Optional: AI API Keys

Copy `.env.example` to `.env` and add your keys for live AI analysis:

```bash
cp .env.example .env
# Edit .env with your keys:
# VITE_GEMINI_API_KEY=your_key    (enables AI analysis + screenshot analysis)
# VITE_GROQ_API_KEY=your_key      (alternative AI analysis)
```

**Without API keys, the app works 100% using the built-in local scam engine.**

## Testing Guide

### Demo Scenarios (Bottom Drawer)
Tap **"Test Demo Scenarios"** at the bottom to expand. Four one-tap scenarios:

1. 🏦 **Fake SBI KYC SMS** → Expected: RED
2. 👮 **CBI Digital Arrest Call** → Expected: RED
3. 📱 **UPI Collect PIN Trick** → Expected: RED
4. 💡 **MSEB Bill Reminder** → Expected: GREEN

### Voice Testing
1. Tap the blue "Bolo / Speak" button
2. Speak any suspicious message (Hindi, English, or mix)
3. Wait 2.5 seconds of silence (or tap again to stop)
4. Hear and see the verdict

### Noise Fallback Testing
1. Toggle **"Simulate Noisy Room"** in the demo drawer
2. Tap the mic or any demo scenario
3. Three large fallback buttons appear
4. Tap any button for an instant tailored verdict

### Family Alert Flow
1. After a RED/AMBER verdict, tap **"Alert [Name] on WhatsApp"**
2. Or say "Haan" / "Yes" when asked via voice
3. WhatsApp opens with a pre-filled alert message
4. A toast confirms the alert was sent

### Upload / Paste Testing
1. Tap **"Upload Screenshot / Paste SMS"**
2. Paste any suspicious SMS text, or upload a screenshot image
3. The app analyzes the text and shows a verdict

## Tech Stack

- React 18 + Vite 6 + Tailwind CSS 3
- Web Speech API (recognition + synthesis)
- Web Audio API (mic waveform visualization)
- Tesseract.js (OCR for screenshots)
- lucide-react (icons)
- localStorage (persistence)

## Project Structure

```
src/
├── components/
│   ├── TopBar.jsx          # Logo + family badge + history
│   ├── MicButton.jsx       # Pulsing mic button
│   ├── Waveform.jsx        # Live audio waveform
│   ├── TranscriptBox.jsx   # Live/final transcript display
│   ├── VerdictCard.jsx     # Color-coded result card
│   ├── FallbackButtons.jsx # Noise fallback options
│   ├── LoadingWave.jsx     # Analysis loading animation
│   ├── DemoDrawer.jsx      # Demo scenarios drawer
│   ├── UploadSheet.jsx     # Screenshot/SMS upload modal
│   ├── FamilyModal.jsx     # Family contact editor
│   ├── HistoryPanel.jsx    # Check history panel
│   ├── WelcomePrompt.jsx   # First-visit welcome
│   └── Toast.jsx           # Alert notifications
├── services/
│   ├── scamAnalyzer.js     # Hybrid analysis engine
│   ├── localScamEngine.js  # Offline Indian scam classifier
│   ├── phoneticNormalizer.js # STT phonetic fixes
│   ├── voiceSynthesis.js   # Indian voice TTS
│   └── storage.js          # localStorage persistence
├── data/
│   └── demoScenarios.js    # 4 demo test cases
├── hooks/
│   └── useSpeechRecognition.js  # Voice + waveform hook
├── App.jsx                 # Main app shell
├── main.jsx                # Entry point
└── index.css               # Tailwind + animations
```
