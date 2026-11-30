// Local Indian scam classification engine — works 100% offline
// Detects BOTH scam message text AND user descriptions of what happened
// Supports English, Hinglish, Marathi-English, and Devanagari (Hindi/Marathi)

const RED_FLAG_PATTERNS = [
  // ══════════════════════════════════════════════════════
  // A. SCAM MESSAGE PATTERNS (detecting scam text directly)
  // ══════════════════════════════════════════════════════

  // Threats & urgency
  { pattern: /\b(digital\s*arrest|arrest\s*(warrant|hoga|kar\s*denge)|police\s*(case|arrest)|fir\s*ho(ga|gi))\b/i, category: 'threat', weight: 10 },
  { pattern: /\b(cbi|customs|enforcement\s*directorate|narcotics|income\s*tax\s*raid|ed\s*notice)\b/i, category: 'authority_impersonation', weight: 9 },
  { pattern: /\b(account\s*(block|freeze|suspend|close|band)|khata\s*(band|block)|bank\s*freeze)\b/i, category: 'urgency', weight: 8 },
  { pattern: /\b(immediately|turant|abhi|jaldi\s*karo|aaj\s*hi|urgent|last\s*chance|final\s*warning)\b/i, category: 'urgency', weight: 6 },
  { pattern: /\b(electricity\s*(cut|disconnect|katega)|bijli\s*kat(ega|jayegi)|light\s*cut)\b/i, category: 'urgency', weight: 8 },
  { pattern: /\b(video\s*call\s*(aaya|se|pe)|whatsapp\s*call\s*(aaya|se))\b/i, category: 'impersonation_call', weight: 7 },

  // Financial data in scam messages / standalone sensitive credentials
  { pattern: /\b(otp|one\s*time\s*password)\b/i, category: 'otp_request', weight: 9 },
  { pattern: /\b(upi\s*pin|atm\s*pin|bank\s*pin|debit\s*pin|credit\s*pin|mpin|tpin|pin\s*(daalo|enter|insert|batao|dijiye|bhejo|number|code))\b/i, category: 'pin_request', weight: 10 },
  { pattern: /\b(cvv|card\s*number|credit\s*card|debit\s*card\s*number)\b/i, category: 'card_data', weight: 8 },
  { pattern: /\b(bank\s*account\s*(number|details)|ifsc|account\s*details\s*(bhejo|dijiye|batao)|upi\s*id\b.{0,20}\b(pin|ask|send|share|bhej|maang))\b/i, category: 'bank_data', weight: 8 },
  { pattern: /\b(aadhaar\s*(number|card|details|bhejo|dijiye))\b/i, category: 'id_theft', weight: 6 },

  // Suspicious links & apps
  { pattern: /https?:\/\/[^\s]*\.(apk|exe|zip)\b/i, category: 'malicious_download', weight: 10 },
  { pattern: /https?:\/\/(?!www\.(sbi|hdfcbank|icicibank|rbi|npci|uidai|gov)\.(in|co\.in|org))[^\s]+/i, category: 'suspicious_link', weight: 5 },
  { pattern: /\b(click\s*(here|karo|karein|kijiye)|link\s*(pe|par|click)|download\s*app)\b/i, category: 'link_coercion', weight: 6 },
  { pattern: /\.(apk)\b/i, category: 'malicious_download', weight: 10 },

  // Money / QR tricks
  { pattern: /\b(qr\s*code\s*scan|scan\s*(karke|karo|kijiye)\s*(upi|pin|pay))/i, category: 'qr_scam', weight: 9 },
  { pattern: /\b(paisa\s*(bhej|receive|le)|rupay?e\s*(bhej|aayenge|milenge)|money\s*(send|receive|transfer))\b/i, category: 'money_scam', weight: 5 },
  { pattern: /\b(lottery|jackpot|prize\s*money|winner|inam|crore\s*rupay?e|lakh\s*rupay?e)\b/i, category: 'lottery_scam', weight: 9 },
  { pattern: /\b(cashback|refund\s*(milega|aayega|process)|claim\s*(karo|karein))\b/i, category: 'refund_scam', weight: 6 },

  // KYC / Verification scam (including checking a received KYC SMS/call)
  { pattern: /\b(kyc\s*(update|verify|expire|pending|karo|karein|kijiye|immediately))\b/i, category: 'kyc_scam', weight: 8 },
  { pattern: /\b(sbi|hdfc|icici|axis|bank|paytm|phonepe|gpay)\s*kyc\b/i, category: 'kyc_scam', weight: 7 },
  { pattern: /\bkyc\s*(message|sms|call|link|alert|notice|msg)\b/i, category: 'kyc_scam', weight: 7 },
  { pattern: /\bkyc\b/i, category: 'kyc_scam', weight: 5 },
  { pattern: /\b(verify\s*your\s*(account|identity)|verification\s*pending)\b/i, category: 'verification_scam', weight: 7 },

  // Parcel / courier scam
  { pattern: /\b(parcel\s*(mein|se|pakda|seized)|courier\s*(mein|se|drugs)|contraband)\b/i, category: 'parcel_scam', weight: 9 },

  // ══════════════════════════════════════════════════════
  // B. USER DESCRIPTION PATTERNS (user TELLS us what happened)
  //    e.g. "a random user asked for my bank pin", "should I enter my PIN?"
  // ══════════════════════════════════════════════════════

  // PIN descriptions (English)
  { pattern: /\b(ask(ed|ing|s)?|want(ed|ing|s)?|demand(ed|ing|s)?|request(ed|ing|s)?|tell(ing)?|give|share|send|enter|insert)\b.{0,35}\b(pin|bank\s*pin|atm\s*pin|upi\s*pin|debit\s*pin|credit\s*pin)\b/i, category: 'pin_request', weight: 10 },
  { pattern: /\b(pin|bank\s*pin|atm\s*pin|upi\s*pin)\b.{0,35}\b(ask(ed|ing|s)?|want(ed|ing|s)?|demand(ed|ing|s)?|enter|insert|maang|pucha|chahiye)\b/i, category: 'pin_request', weight: 10 },
  { pattern: /\b(my|your|mera|mere|apna|aapka)\s+(bank(?:'s|s)?\s*|atm\s*|upi\s*|debit\s*|credit\s*)?(pin)\b/i, category: 'pin_request', weight: 9 },
  { pattern: /\b(got|received|have)\b.{0,20}\b(pin)\b.{0,20}\b(enter|insert|put|share|give)\b/i, category: 'pin_request', weight: 10 },

  // PIN descriptions (Hindi/Hinglish)
  { pattern: /\b(pin|upi\s*pin|atm\s*pin|bank\s*pin)\s*(maang|mang|pooch|puch|chahiye|de\s*do|bata|bhej|daal)\b/i, category: 'pin_request', weight: 10 },
  { pattern: /\b(maang|mang|pooch|puch)\s*(raha|rahi|rahe|rahe\s*hain|rahe\s*hai)?.{0,20}\b(pin|upi\s*pin|atm\s*pin|bank\s*pin)\b/i, category: 'pin_request', weight: 10 },

  // OTP descriptions
  { pattern: /\b(ask(ed|ing|s)?|want(ed|ing|s)?|demand(ed|ing|s)?|request(ed|ing|s)?|tell(ing)?|give|share|send|enter)\b.{0,35}\b(otp|one\s*time\s*password)\b/i, category: 'otp_request', weight: 10 },
  { pattern: /\b(otp)\b.{0,35}\b(ask(ed|ing|s)?|want(ed|ing|s)?|demand(ed|ing|s)?|maang|pucha|chahiye)\b/i, category: 'otp_request', weight: 10 },
  { pattern: /\b(otp|one\s*time\s*password)\s*(maang|mang|pooch|puch|chahiye|de\s*do|bata|bhej|daal)\b/i, category: 'otp_request', weight: 10 },
  { pattern: /\b(maang|mang|pooch|puch)\s*(raha|rahi|rahe|rahe\s*hain|rahe\s*hai)?.{0,20}\b(otp)\b/i, category: 'otp_request', weight: 10 },

  // Password descriptions
  { pattern: /\b(ask(ed|ing|s)?|want(ed|ing|s)?|demand(ed|ing|s)?|share|give|send|tell|enter)\b.{0,35}\b(password|passcode|net\s*banking\s*password)\b/i, category: 'pin_request', weight: 9 },
  { pattern: /\b(password|passcode)\s*(maang|mang|pooch|puch|chahiye|de\s*do|bata|bhej)\b/i, category: 'pin_request', weight: 9 },

  // CVV / Card descriptions
  { pattern: /\b(ask(ed|ing|s)?|want(ed|ing|s)?|demand(ed|ing|s)?|share|give|send|tell|enter)\b.{0,35}\b(cvv|card\s*number|card\s*details|expiry\s*date)\b/i, category: 'card_data', weight: 9 },
  { pattern: /\b(cvv|card\s*number|card\s*details)\s*(maang|mang|pooch|puch|chahiye|de\s*do|bata|bhej)\b/i, category: 'card_data', weight: 9 },

  // Bank details / ID descriptions
  { pattern: /\b(ask(ed|ing|s)?|want(ed|ing|s)?|demand(ed|ing|s)?|share|give|send|tell)\b.{0,35}\b(bank\s*details|account\s*number|account\s*details|bank\s*account|upi\s*id|bank\s*id|netbanking\s*id|customer\s*id)\b/i, category: 'bank_data', weight: 9 },
  { pattern: /\b(bank\s*details|account\s*number|account\s*details|upi\s*id|bank\s*id)\s*(maang|mang|pooch|puch|chahiye|de\s*do|bata|bhej)\b/i, category: 'bank_data', weight: 9 },

  // Aadhaar descriptions
  { pattern: /\b(ask(ed|ing|s)?|want(ed|ing|s)?|demand(ed|ing|s)?|share|give|send|tell)\b.{0,35}\b(aadhaar|aadhar|adhaar)\b/i, category: 'id_theft', weight: 8 },

  // Money transfer descriptions
  { pattern: /\b(ask(ed|ing|s)?|want(ed|ing|s)?|tell(ing)?)\b.{0,35}\b(send\s*money|transfer\s*money|paisa\s*bhej|paise\s*bhej|rupay?e\s*bhej|money\s*bhej|pay)\b/i, category: 'money_scam', weight: 8 },
  { pattern: /\b(paisa|paise|rupay?e|money)\s*(maang|mang|chahiye|de\s*do|bhej)\b/i, category: 'money_scam', weight: 8 },

  // Threat/authority descriptions
  { pattern: /\b(say(ing|s)?|claim(ing|s)?|told|bol\s*(raha|rahi|rahe)|keh\s*(raha|rahi|rahe)|bata\s*(raha|rahi|rahe))\b.{0,35}\b(police|cbi|customs|arrest|case|fir|jail|court)\b/i, category: 'threat', weight: 9 },
  { pattern: /\b(threatening|dhamki|daraa?\s*(raha|rahi|rahe)|dhamka\s*(raha|rahi|rahe))\b/i, category: 'threat', weight: 9 },

  // Link/app descriptions
  { pattern: /\b(send|sent|received|got|bheja|bhej|aaya)\b.{0,25}\b(link|app|apk|file|download)\b/i, category: 'suspicious_link', weight: 7 },
  { pattern: /\b(ask(ed|ing)?|bol\s*(raha|rahe)|should\s*i)\b.{0,25}\b(click|download|install)\b/i, category: 'link_coercion', weight: 7 },

  // QR code descriptions
  { pattern: /\b(ask(ed|ing)?|bol\s*(raha|rahe)|want(ed|s)?|should\s*i)\b.{0,25}\b(scan|qr\s*code)\b/i, category: 'qr_scam', weight: 8 },

  // Generic "someone / random user / stranger / unknown" + suspicious action
  { pattern: /\b(random|unknown|stranger|someone|somebody|anyone|caller|anjaana?|koi\s*(aadmi|vyakti|ladka|number)?|ek\s*(aadmi|vyakti|number))\b.{0,45}\b(pin|otp|cvv|password|bank|money|paisa|paise|link|download|kyc|aadhaar|card)\b/i, category: 'money_scam', weight: 8 },
  { pattern: /\b(fraud|scam|dhokha|cheat|thug|loot|fake)\b/i, category: 'threat', weight: 7 },

  // ══════════════════════════════════════════════════════
  // D. ULTRA-SIMPLE SAFETY NETS — catches anything with PIN/OTP/UPI PIN in context of sharing/asking
  //    These are broad, high-weight catches that cannot be missed no matter the sentence structure
  // ══════════════════════════════════════════════════════

  // Any sentence containing "my bank pin" or "my ATM pin" or "my UPI pin" — these are ALWAYS suspicious
  { pattern: /\bmy\s+(bank|atm|upi|debit|credit|mpin|net\s*banking)('?s)?\s*(pin|otp|password|id)\b/i, category: 'pin_request', weight: 10 },
  { pattern: /\byour\s+(bank|atm|upi|debit|credit|mpin)('?s)?\s*(pin|otp|password)\b/i, category: 'pin_request', weight: 10 },
  // "bank pin" or "upi pin" anywhere — extremely high risk keywords  
  { pattern: /\b(bank\s*pin|atm\s*pin|upi\s*pin|debit\s*pin|credit\s*pin|mpin|m-pin|tpin|t-pin)\b/i, category: 'pin_request', weight: 10 },
  // Standalone "pin" with any action verb in the same sentence (45 char window both sides)
  { pattern: /\b(ask|enter|insert|share|give|send|tell|maang|daal|bata|bhej|type|input)\b.{0,40}\bpin\b/i, category: 'pin_request', weight: 9 },
  { pattern: /\bpin\b.{0,40}\b(ask|enter|insert|share|give|send|tell|maang|daal|bata|bhej|type|input)\b/i, category: 'pin_request', weight: 9 },
  // "bank's pin" / "bank's UPI" possessives
  { pattern: /\bbank'?s?\s*(pin|otp|upi|password|id|account)\b/i, category: 'pin_request', weight: 10 },
  // "caller asked" is always suspicious
  { pattern: /\bcaller\s+(ask(ed|s|ing)?|want(ed|s|ing)?|demand(ed|s|ing)?|said|told)\b/i, category: 'money_scam', weight: 7 },
  // "asking for my" — something sensitive
  { pattern: /\basking\s+for\s+my\s+(bank|atm|upi|pin|otp|password|cvv|card|account|aadhaar)/i, category: 'pin_request', weight: 10 },
  // "should I enter" / "should I give" anything sensitive
  { pattern: /\bshould\s+i\s+(enter|insert|give|share|send|tell|type)\b.{0,30}\b(pin|otp|password|cvv|card|money|bank)/i, category: 'pin_request', weight: 10 },
  // Message received asking for PIN/OTP
  { pattern: /\b(received|got|aaya|ayi)\b.{0,40}\b(pin|otp|password|cvv|bank\s*details)\b/i, category: 'pin_request', weight: 8 },

  // ══════════════════════════════════════════════════════
  // C. DEVANAGARI HINDI & MARATHI PATTERNS (no \b since JS \b fails on Unicode!)
  // ══════════════════════════════════════════════════════

  { pattern: /(पिन|यूपीआई\s*पिन|एटीएम\s*पिन|बैंक\s*पिन|एमपिन|पेन\s*(?:डाल|मांग|दे|बता))/u, category: 'pin_request', weight: 10 },
  { pattern: /(ओटीपी|वन\s*टाइम\s*पासवर्ड)/u, category: 'otp_request', weight: 10 },
  { pattern: /(पासवर्ड|सीवीवी|कार्ड\s*नंबर|खाता\s*नंबर|बैंक\s*(?:डिटेल|जानकारी))/u, category: 'bank_data', weight: 9 },
  { pattern: /(केवाईसी|के\s*वाई\s*सी)/u, category: 'kyc_scam', weight: 7 },
  { pattern: /(डिजिटल\s*अरेस्ट|अरेस्ट|गिरफ्तार|पुलिस|सीबीआई|कस्टम्स|एफआईआर|जेल|वारंट|धमकी)/u, category: 'threat', weight: 10 },
  { pattern: /(लिंक|ऐप|डाउनलोड|एपीके|क्लिक)/u, category: 'suspicious_link', weight: 7 },
  { pattern: /(क्यूआर\s*कोड|स्कैन)/u, category: 'qr_scam', weight: 8 },
  { pattern: /(लॉटरी|इनाम|करोड़|लाख\s*रुपये|रिफंड|कैशबैक)/u, category: 'lottery_scam', weight: 9 },
  { pattern: /(पार्सल|कूरियर|ड्रग्स|बिजली\s*(?:कट|बिल)|खाता\s*(?:बंद|ब्लॉक|फ्रीज))/u, category: 'urgency', weight: 8 },
  { pattern: /(पैसे|रुपये|रुपए|पैसा).{0,20}(मांग|भेज|डाल|ट्रांसफर|दे)/u, category: 'money_scam', weight: 8 },
  { pattern: /(मांग|पूछ).{0,20}(रहा|रही|रहे|है|हैं)/u, category: 'money_scam', weight: 4 },
];

const SAFE_PATTERNS = [
  { pattern: /\b(official\s*app|official\s*website|gov\.in|sbi\.co\.in)\b/i, weight: 3 },
  { pattern: /\b(reminder|yaad\s*dilana|due\s*date|bill\s*pay|bharave)\b/i, weight: 3 },
  { pattern: /\b(appointment|booking\s*confirm|order\s*deliver)\b/i, weight: 2 },
];

const CATEGORY_RESPONSES = {
  threat: {
    hi: 'Yeh ek fraud call hai ji. Koi bhi sarkari agency phone pe arrest nahi karti. Turant phone kaatiye.',
    en: 'This is a fraud call. No government agency arrests people over phone. Please disconnect immediately.',
    mr: 'He fraud call aahe. Koni sarkaari agency phone varun arrest karat nahi. Phone band kara.',
  },
  authority_impersonation: {
    hi: 'Yeh CBI ya police wala nahi hai ji — yeh dhokha dene wala call hai. Asli CBI kabhi phone pe paisa nahi maangti.',
    en: 'This is not a real CBI or police call — it is a fraud call. Real CBI never asks for money over phone.',
    mr: 'He CBI kinva police nahi — fraud call aahe. Khare CBI kadhi phone varun paisa maagat nahi.',
  },
  urgency: {
    hi: 'Daraane ki koshish ho rahi hai ji. Koi bhi bank aapka account phone pe band nahi karta. Apne bank ke official number pe call karein.',
    en: 'They are trying to scare you. No bank blocks your account via phone call. Contact your bank on the official number.',
    mr: 'Ghaabravu naka. Koni bank phone varun account band karat nahi. Official number var call kara.',
  },
  otp_request: {
    hi: 'OTP kabhi kisi ko mat batayiye ji! OTP maangne wala hamesha fraud hota hai.',
    en: 'Never share your OTP with anyone! Anyone asking for your OTP is a fraud.',
    mr: 'OTP koni la sangoo naka! OTP maagnara nehmich fraud asto.',
  },
  pin_request: {
    hi: 'PIN kabhi kisi ko mat batayiye ji! Koi bhi aapka bank PIN, ATM PIN ya UPI PIN nahi maang sakta — yeh pakka dhokha hai.',
    en: 'Never share or enter your PIN! No one can ask for your bank PIN, ATM PIN, or UPI PIN — this is a confirmed scam.',
    mr: 'PIN koni la sangoo naka! Koni tumcha bank PIN, ATM PIN kinva UPI PIN maagoo shakat nahi — he pakka fraud aahe.',
  },
  card_data: {
    hi: 'Apna card number ya CVV kabhi phone pe mat batayiye ji. Yeh fraud hai.',
    en: 'Never share your card number or CVV over the phone. This is a fraud.',
    mr: 'Card number kinva CVV phone var sangoo naka. He fraud aahe.',
  },
  bank_data: {
    hi: 'Bank details ya ID phone pe maangna fraud hai ji. Apna bank khud aapse details nahi maangta.',
    en: 'Asking for bank details or ID over phone is fraud. Your bank will never ask for details this way.',
    mr: 'Phone var bank details maagne fraud aahe. Tumcha bank ase kadhi maagat nahi.',
  },
  id_theft: {
    hi: 'Aadhaar number phone pe mat dijiye ji. Yeh aapki pehchaan chori kar sakte hain.',
    en: 'Do not share your Aadhaar number over the phone. They may steal your identity.',
    mr: 'Aadhaar number phone var deu naka. Tumchi olakh choree hoo shakti.',
  },
  malicious_download: {
    hi: 'Yeh nakli link hai ji — isme fraud app hai. Kabhi bhi .apk file download mat kariye.',
    en: 'This is a fake link with a malicious app. Never download .apk files from messages.',
    mr: 'He nakli link aahe — fraud app aahe. Kadhi .apk file download karu naka.',
  },
  suspicious_link: {
    hi: 'Is link pe click mat kariye ji. Yeh nakli website lag rahi hai jo aapki jaankari chori kar sakti hai.',
    en: 'Do not click this link. It appears to be a fake website that could steal your information.',
    mr: 'Ya link var click karu naka. He nakli website aahe jo tumchi mahiti choree karu shakte.',
  },
  link_coercion: {
    hi: 'Kisi bhi message ke link pe click mat kariye ji. Pehle apne parivaar se poochiye.',
    en: 'Do not click links in messages. Check with your family first.',
    mr: 'Message madhli link var click karu naka. Aadhi family la vicharaa.',
  },
  qr_scam: {
    hi: 'QR code scan karke PIN daalna matlab paisa dena hota hai, lena nahi ji! Yeh pakka dhokha hai.',
    en: 'Scanning a QR code and entering PIN means sending money, not receiving! This is a confirmed scam.',
    mr: 'QR code scan karun PIN takne mhanje paisa dene aahe, ghene nahi! He pakka fraud aahe.',
  },
  money_scam: {
    hi: 'Anjaan aadmi ko paise ya jaankari mat dijiye ji. Yeh fraud ho sakta hai — pehle family se poochiye.',
    en: 'Do not give money or personal info to strangers. This could be fraud — check with family first.',
    mr: 'Anolakhya vyaktila paisa kinva mahiti deu naka. He fraud asu shakte — aadhi family la vicharaa.',
  },
  lottery_scam: {
    hi: 'Lottery ya prize money wala message hamesha fraud hota hai ji. Kabhi koi free mein crore nahi deta.',
    en: 'Lottery or prize money messages are always fraud. No one gives crores for free.',
    mr: 'Lottery kinva prize money message nehmich fraud asto. Koni free madhe crore det nahi.',
  },
  refund_scam: {
    hi: 'Refund ke naam pe dhokha ho raha hai ji. Asli refund mein kabhi OTP ya PIN nahi maanga jaata.',
    en: 'This is a refund scam. Real refunds never require OTP or PIN.',
    mr: 'Refund chya naavane fraud hoto aahe. Kharya refund madhe kadhi OTP kinva PIN lagat nahi.',
  },
  kyc_scam: {
    hi: 'KYC wale SMS ya call aksar nakli hote hain ji! Link pe click mat karein — sirf bank branch ya official app use karein.',
    en: 'KYC messages and calls are often fake! Never click links or share OTP/PIN — check only in your official bank app or branch.',
    mr: 'KYC wale SMS kinva call nehmich nakli asu shaktat! Link var click karu naka — fakt bank branch kinva official app vaapra.',
  },
  verification_scam: {
    hi: 'Verification ke naam pe dhokha ho raha hai ji. Asli bank kabhi phone pe verification nahi karti.',
    en: 'This is a fake verification. Real banks never verify accounts over phone.',
    mr: 'He nakli verification aahe. Khari bank kadhi phone varun verification karat nahi.',
  },
  parcel_scam: {
    hi: 'Parcel mein Aadhaar ya drugs milne ka jhootha daawa hai ji. Yeh "digital arrest" wala naya dhokha hai. Phone kaat dijiye.',
    en: 'This is a fake claim about Aadhaar/drugs in a parcel. This is the "digital arrest" scam. Hang up.',
    mr: 'Parcel madhe Aadhaar kinva drugs sapdle he khote aahe. He "digital arrest" fraud aahe. Phone band kara.',
  },
  impersonation_call: {
    hi: 'Video call pe sarkari wardi dikhana bhi fraud ho sakta hai ji. Asli officer video call pe case nahi chalate.',
    en: 'Showing uniform on video call can also be fraud. Real officers do not conduct cases over video call.',
    mr: 'Video call var sarkaari uniform dakhvne suddha fraud asu shakte. Khare officer video call var case chalvat nahi.',
  },
};

const SAFE_RESPONSE = {
  hi: 'Yeh message safe lagta hai ji. Koi fraud ke signs nahi hain. Fir bhi koi shak ho toh family se zaroor poochiye.',
  en: 'This message appears safe. No signs of fraud detected. Still, if in doubt, check with your family.',
  mr: 'He message safe vaatte. Fraud che kahi signs nahi. Tari shanka aslyaas family la vicharaa.',
};

const AMBER_RESPONSE = {
  hi: 'Yeh message thoda shak paida karta hai ji. Savdhaan rahiye — paise ya jaankari dene se pehle family se zaroor baat kariye.',
  en: 'This message is a bit suspicious. Be careful — talk to your family before sharing any money or information.',
  mr: 'He message thoda sanshayaspada aahe. Savdhan rahaa — paisa kinva mahiti denyapurvi family shi bolaa.',
};

/**
 * Detect language mix of input text
 */
function detectLanguage(text) {
  const hindiChars = (text.match(/[\u0900-\u097F]/g) || []).length;
  const marathiWords = /\b(aahe|tumchya|varun|bharave|naka|kara|kinva|madhe|che)\b/i.test(text);
  const hinglishWords = /\b(hai|hain|karo|kijiye|mein|se|ka|ke|ki|pe|wala|aaya|bol|raha|mat)\b/i.test(text);

  if (marathiWords) return 'mr';
  if (hindiChars > 2 || hinglishWords) return 'hi';
  return 'en';
}

/**
 * Analyze text for scam patterns — the core local engine
 * @param {string} text - Normalized input text
 * @returns {{ verdict: 'RED'|'AMBER'|'GREEN', score: number, reason: string, category: string|null, lang: string }}
 */
export function analyzeLocally(text) {
  const lang = detectLanguage(text);
  let totalRedScore = 0;
  let totalSafeScore = 0;
  let topCategory = null;
  let topWeight = 0;

  // Check red flags
  for (const rule of RED_FLAG_PATTERNS) {
    if (rule.pattern.test(text)) {
      totalRedScore += rule.weight;
      if (rule.weight > topWeight) {
        topWeight = rule.weight;
        topCategory = rule.category;
      }
    }
  }

  // Check safe patterns
  for (const rule of SAFE_PATTERNS) {
    if (rule.pattern.test(text)) {
      totalSafeScore += rule.weight;
    }
  }

  // Verdict logic (strictly biased toward safety)
  if (totalRedScore >= 8 || topWeight >= 8) {
    const responses = CATEGORY_RESPONSES[topCategory] || CATEGORY_RESPONSES.threat;
    return {
      verdict: 'RED',
      score: Math.min(totalRedScore, 100),
      reason: responses[lang] || responses.en,
      category: topCategory,
      lang,
    };
  }

  if (totalRedScore > 0) {
    const responses = topCategory ? CATEGORY_RESPONSES[topCategory] : null;
    return {
      verdict: 'AMBER',
      score: totalRedScore,
      reason: responses
        ? responses[lang] || responses.en
        : AMBER_RESPONSE[lang] || AMBER_RESPONSE.en,
      category: topCategory,
      lang,
    };
  }

  return {
    verdict: 'GREEN',
    score: totalSafeScore,
    reason: SAFE_RESPONSE[lang] || SAFE_RESPONSE.en,
    category: null,
    lang,
  };
}

export { detectLanguage, CATEGORY_RESPONSES, SAFE_RESPONSE, AMBER_RESPONSE };
