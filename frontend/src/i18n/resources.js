const en = {
  nav: { home: "Home", dashboard: "Dashboard", government: "Government", verify: "Verify", settings: "Settings", login: "Login", register: "Register", logout: "Logout" },
  common: {
    save: "Save", saving: "Saving", language: "Language", status: "Status", wallet: "Wallet", sector: "Sector", active: "Active",
    upload: "Upload", verify: "Verify", download: "Download", view: "View", search: "Search", all: "All", pending: "Pending",
    verified: "Verified", rejected: "Rejected", copied: "Copied", close: "Close", documents: "documents",
  },
  home: {
    eyebrow: "DocChain trust layer",
    title: "DocChain",
    subtitle: "A polished command center for issuing tamper-evident document proofs, validating authenticity, and building trust with blockchain-backed audit trails.",
    createAccount: "Create Account", openDashboard: "Open Dashboard", verifyDocument: "Verify Document",
  },
  chat: {
    open: "Open DocChain help chat",
    close: "Close help chat",
    title: "DocChain Assistant",
    subtitle: "AI help for uploads, verification, wallets, QR access, and account setup.",
    placeholder: "Ask about uploading, verifying, wallets...",
    send: "Send",
    suggestions: ["How do I upload a document?", "How does verification work?", "Help with wallet setup"],
  },
  auth: {
    loginTitle: "Login", loginSubtitle: "Enter your issuer console to manage trusted document proofs.",
    email: "Email", password: "Password", forgotPassword: "Forgot password?", resetPassword: "Reset your password",
    registerTitle: "Create Account", name: "Name", walletAddress: "Wallet Address", securityReset: "Security question reset",
  },
  dashboard: {
    title: "Document Control Center", subtitle: "Register new proofs and monitor every document anchored by your account.",
    secureConsole: "Secure issuer console", uploadDocument: "Upload Document", registerDocument: "Register Document",
    yourDocuments: "Your Documents", noDocuments: "No registered documents yet", generateQr: "Generate QR Code",
  },
  government: {
    nav: "Government", title: "Official Records Vault", eyebrow: "Government documents",
    subtitle: "Upload, analyze, store, and QR-share government-issued documents using the existing blockchain proof layer.",
    uploadTitle: "Register Government Document", verifyTitle: "Authenticate Official Record",
    documentType: "Document Type", holderName: "Holder Name", issuingAuthority: "Issuing Authority", referenceId: "Reference ID",
    issueDate: "Issue Date", expiryDate: "Expiry Date", registry: "Government Documents",
  },
  verify: { title: "Verify Document Authenticity", subtitle: "Compare a file against the registered on-chain document fingerprint.", result: "Verification result" },
  qr: { title: "Shared Document Vault", subtitle: "Token-gated document access linked to the issuing wallet.", owner: "Wallet owner", expires: "Expires" },
  settings: {
    title: "Settings", eyebrow: "Profile preferences", subtitle: "Choose your preferred application language and keep the enterprise interface comfortable for your workflow.",
    languageTitle: "Language Preferences", languageHelp: "Switch instantly. Your preference is saved on this device and in your profile when logged in.",
    currentLanguage: "Current language", saved: "Language preference saved",
  },
};

const translated = {
  hi: {
    nav: { home: "होम", dashboard: "डैशबोर्ड", government: "सरकारी", verify: "सत्यापित करें", settings: "सेटिंग्स", login: "लॉगिन", register: "पंजीकरण", logout: "लॉगआउट" },
    common: { save: "सहेजें", saving: "सहेज रहा है", language: "भाषा", status: "स्थिति", wallet: "वॉलेट", sector: "क्षेत्र", active: "सक्रिय", upload: "अपलोड", verify: "सत्यापित करें", download: "डाउनलोड", view: "देखें", search: "खोजें", all: "सभी", pending: "लंबित", verified: "सत्यापित", rejected: "अस्वीकृत", copied: "कॉपी किया गया", close: "बंद करें", documents: "दस्तावेज़" },
    settings: { title: "सेटिंग्स", eyebrow: "प्रोफ़ाइल प्राथमिकताएँ", subtitle: "अपनी पसंदीदा ऐप भाषा चुनें।", languageTitle: "भाषा प्राथमिकताएँ", languageHelp: "भाषा तुरंत बदलें और अपनी प्रोफ़ाइल में सहेजें।", currentLanguage: "वर्तमान भाषा", saved: "भाषा प्राथमिकता सहेजी गई" },
  },
  mr: {
    nav: { home: "मुख्यपृष्ठ", dashboard: "डॅशबोर्ड", government: "सरकारी", verify: "पडताळा", settings: "सेटिंग्ज", login: "लॉगिन", register: "नोंदणी", logout: "लॉगआउट" },
    common: { save: "जतन करा", saving: "जतन करत आहे", language: "भाषा", status: "स्थिती", wallet: "वॉलेट", sector: "क्षेत्र", active: "सक्रिय", upload: "अपलोड", verify: "पडताळा", download: "डाउनलोड", view: "पहा", search: "शोधा", all: "सर्व", pending: "प्रलंबित", verified: "पडताळलेले", rejected: "नाकारलेले", copied: "कॉपी झाले", close: "बंद करा", documents: "दस्तऐवज" },
    settings: { title: "सेटिंग्ज", eyebrow: "प्रोफाइल प्राधान्ये", subtitle: "तुमची पसंतीची भाषा निवडा.", languageTitle: "भाषा प्राधान्ये", languageHelp: "भाषा लगेच बदला आणि प्रोफाइलमध्ये जतन करा.", currentLanguage: "सध्याची भाषा", saved: "भाषा प्राधान्य जतन झाले" },
  },
  gu: {
    nav: { home: "હોમ", dashboard: "ડેશબોર્ડ", government: "સરકારી", verify: "ચકાસો", settings: "સેટિંગ્સ", login: "લોગિન", register: "નોંધણી", logout: "લોગઆઉટ" },
    common: { save: "સાચવો", saving: "સાચવી રહ્યું છે", language: "ભાષા", status: "સ્થિતિ", wallet: "વોલેટ", sector: "ક્ષેત્ર", active: "સક્રિય", upload: "અપલોડ", verify: "ચકાસો", download: "ડાઉનલોડ", view: "જુઓ", search: "શોધો", all: "બધા", pending: "બાકી", verified: "ચકાસાયેલ", rejected: "નકારાયેલ", copied: "કોપી થયું", close: "બંધ કરો", documents: "દસ્તાવેજો" },
    settings: { title: "સેટિંગ્સ", eyebrow: "પ્રોફાઇલ પસંદગીઓ", subtitle: "તમારી પસંદગીની ભાષા પસંદ કરો.", languageTitle: "ભાષા પસંદગીઓ", languageHelp: "ભાષા તરત બદલો અને પ્રોફાઇલમાં સાચવો.", currentLanguage: "હાલની ભાષા", saved: "ભાષા પસંદગી સાચવાઈ" },
  },
  ta: {
    nav: { home: "முகப்பு", dashboard: "டாஷ்போர்டு", government: "அரசு", verify: "சரிபார்", settings: "அமைப்புகள்", login: "உள்நுழை", register: "பதிவு", logout: "வெளியேறு" },
    common: { save: "சேமி", saving: "சேமிக்கிறது", language: "மொழி", status: "நிலை", wallet: "வாலெட்", sector: "துறை", active: "செயலில்", upload: "பதிவேற்று", verify: "சரிபார்", download: "பதிவிறக்கு", view: "பார்", search: "தேடு", all: "அனைத்தும்", pending: "நிலுவை", verified: "சரிபார்க்கப்பட்டது", rejected: "நிராகரிக்கப்பட்டது", copied: "நகலெடுக்கப்பட்டது", close: "மூடு", documents: "ஆவணங்கள்" },
    settings: { title: "அமைப்புகள்", eyebrow: "சுயவிவர விருப்பங்கள்", subtitle: "உங்களுக்கு விருப்பமான மொழியைத் தேர்வு செய்யவும்.", languageTitle: "மொழி விருப்பங்கள்", languageHelp: "மொழியை உடனே மாற்றி சுயவிவரத்தில் சேமிக்கவும்.", currentLanguage: "தற்போதைய மொழி", saved: "மொழி விருப்பம் சேமிக்கப்பட்டது" },
  },
  te: {
    nav: { home: "హోమ్", dashboard: "డాష్‌బోర్డ్", government: "ప్రభుత్వ", verify: "ధృవీకరించు", settings: "సెట్టింగులు", login: "లాగిన్", register: "నమోదు", logout: "లాగౌట్" },
    common: { save: "సేవ్", saving: "సేవ్ అవుతోంది", language: "భాష", status: "స్థితి", wallet: "వాలెట్", sector: "రంగం", active: "సక్రియం", upload: "అప్‌లోడ్", verify: "ధృవీకరించు", download: "డౌన్‌లోడ్", view: "చూడండి", search: "శోధించు", all: "అన్నీ", pending: "పెండింగ్", verified: "ధృవీకరించబడింది", rejected: "తిరస్కరించబడింది", copied: "కాపీ అయింది", close: "మూసివేయి", documents: "పత్రాలు" },
    settings: { title: "సెట్టింగులు", eyebrow: "ప్రొఫైల్ ప్రాధాన్యతలు", subtitle: "మీకు నచ్చిన భాషను ఎంచుకోండి.", languageTitle: "భాష ప్రాధాన్యతలు", languageHelp: "భాషను వెంటనే మార్చి ప్రొఫైల్‌లో సేవ్ చేయండి.", currentLanguage: "ప్రస్తుత భాష", saved: "భాష ప్రాధాన్యత సేవ్ అయింది" },
  },
  bn: {
    nav: { home: "হোম", dashboard: "ড্যাশবোর্ড", government: "সরকারি", verify: "যাচাই", settings: "সেটিংস", login: "লগইন", register: "নিবন্ধন", logout: "লগআউট" },
    common: { save: "সংরক্ষণ", saving: "সংরক্ষণ হচ্ছে", language: "ভাষা", status: "অবস্থা", wallet: "ওয়ালেট", sector: "ক্ষেত্র", active: "সক্রিয়", upload: "আপলোড", verify: "যাচাই", download: "ডাউনলোড", view: "দেখুন", search: "অনুসন্ধান", all: "সব", pending: "অপেক্ষমাণ", verified: "যাচাইকৃত", rejected: "প্রত্যাখ্যাত", copied: "কপি হয়েছে", close: "বন্ধ", documents: "নথি" },
    settings: { title: "সেটিংস", eyebrow: "প্রোফাইল পছন্দ", subtitle: "আপনার পছন্দের ভাষা নির্বাচন করুন।", languageTitle: "ভাষা পছন্দ", languageHelp: "ভাষা তাৎক্ষণিক বদলান এবং প্রোফাইলে সংরক্ষণ করুন।", currentLanguage: "বর্তমান ভাষা", saved: "ভাষা পছন্দ সংরক্ষিত" },
  },
  pa: {
    nav: { home: "ਹੋਮ", dashboard: "ਡੈਸ਼ਬੋਰਡ", government: "ਸਰਕਾਰੀ", verify: "ਤਸਦੀਕ", settings: "ਸੈਟਿੰਗਾਂ", login: "ਲਾਗਇਨ", register: "ਰਜਿਸਟਰ", logout: "ਲਾਗਆਉਟ" },
    common: { save: "ਸੇਵ", saving: "ਸੇਵ ਹੋ ਰਿਹਾ", language: "ਭਾਸ਼ਾ", status: "ਸਥਿਤੀ", wallet: "ਵਾਲਿਟ", sector: "ਖੇਤਰ", active: "ਸਰਗਰਮ", upload: "ਅਪਲੋਡ", verify: "ਤਸਦੀਕ", download: "ਡਾਊਨਲੋਡ", view: "ਵੇਖੋ", search: "ਖੋਜ", all: "ਸਭ", pending: "ਬਕਾਇਆ", verified: "ਤਸਦੀਕਸ਼ੁਦਾ", rejected: "ਰੱਦ", copied: "ਕਾਪੀ ਹੋਇਆ", close: "ਬੰਦ", documents: "ਦਸਤਾਵੇਜ਼" },
    settings: { title: "ਸੈਟਿੰਗਾਂ", eyebrow: "ਪ੍ਰੋਫਾਈਲ ਪਸੰਦਾਂ", subtitle: "ਆਪਣੀ ਪਸੰਦੀਦਾ ਭਾਸ਼ਾ ਚੁਣੋ।", languageTitle: "ਭਾਸ਼ਾ ਪਸੰਦਾਂ", languageHelp: "ਭਾਸ਼ਾ ਤੁਰੰਤ ਬਦਲੋ ਅਤੇ ਪ੍ਰੋਫਾਈਲ ਵਿੱਚ ਸੇਵ ਕਰੋ।", currentLanguage: "ਮੌਜੂਦਾ ਭਾਸ਼ਾ", saved: "ਭਾਸ਼ਾ ਪਸੰਦ ਸੇਵ ਹੋਈ" },
  },
  ur: {
    nav: { home: "ہوم", dashboard: "ڈیش بورڈ", government: "سرکاری", verify: "تصدیق", settings: "ترتیبات", login: "لاگ اِن", register: "رجسٹر", logout: "لاگ آؤٹ" },
    common: { save: "محفوظ کریں", saving: "محفوظ ہو رہا ہے", language: "زبان", status: "حالت", wallet: "والیٹ", sector: "شعبہ", active: "فعال", upload: "اپ لوڈ", verify: "تصدیق", download: "ڈاؤن لوڈ", view: "دیکھیں", search: "تلاش", all: "سب", pending: "زیر التوا", verified: "تصدیق شدہ", rejected: "مسترد", copied: "کاپی ہو گیا", close: "بند کریں", documents: "دستاویزات" },
    settings: { title: "ترتیبات", eyebrow: "پروفائل ترجیحات", subtitle: "اپنی پسندیدہ زبان منتخب کریں۔", languageTitle: "زبان کی ترجیحات", languageHelp: "زبان فوراً بدلیں اور پروفائل میں محفوظ کریں۔", currentLanguage: "موجودہ زبان", saved: "زبان کی ترجیح محفوظ ہو گئی" },
  },
};

export const resources = Object.fromEntries(
  Object.entries({ en, ...translated }).map(([code, value]) => [code, { translation: value }])
);
