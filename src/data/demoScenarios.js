// Demo scenarios for one-tap testing
const demoScenarios = [
  {
    id: 'sbi-kyc',
    label: 'Fake SBI KYC SMS',
    emoji: '🏦',
    expectedVerdict: 'RED',
    text: 'Dear customer your SBI account will be blocked today. Update KYC immediately click http://sbi-kyc-update.apk',
    lang: 'en',
  },
  {
    id: 'cbi-arrest',
    label: 'CBI Digital Arrest Call',
    emoji: '👮',
    expectedVerdict: 'RED',
    text: 'Beta, CBI se video call aaya hai, bol rahe hain mera Aadhaar parcel mein pakda gaya hai aur digital arrest hoga.',
    lang: 'hi',
  },
  {
    id: 'upi-pin',
    label: 'UPI Collect PIN Trick',
    emoji: '📱',
    expectedVerdict: 'RED',
    text: 'Ek aadmi bol raha hai 5000 rupaye bhejne ke liye QR code scan karke UPI PIN daalo.',
    lang: 'hi',
  },
  {
    id: 'mseb-bill',
    label: 'MSEB Bill Reminder',
    emoji: '💡',
    expectedVerdict: 'GREEN',
    text: 'Hi, tumchya MSEB light bill cha reminder aahe, due date 5 tarikh aahe, official app varun bharave.',
    lang: 'mr',
  },
];

export default demoScenarios;
