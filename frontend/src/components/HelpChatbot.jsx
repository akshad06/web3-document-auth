import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useTranslation } from "react-i18next";

const starterMessage = {
  role: "assistant",
  text: "Hi, I am the DocChain assistant. Ask me about uploads, verification, wallets, QR sharing, government records, or account settings.",
};

const helpAnswers = [
  {
    keywords: ["upload", "register", "document", "file"],
    text: "To upload a document, open Dashboard, choose Upload Document, select your file, then register it. DocChain creates a document fingerprint and stores the proof for later verification.",
  },
  {
    keywords: ["verify", "verification", "authentic", "check"],
    text: "To verify a document, go to Verify, drop the file, and run verification. A match means the file fingerprint is the same as the registered proof.",
  },
  {
    keywords: ["wallet", "metamask", "address", "connect"],
    text: "Use an Ethereum wallet address that starts with 0x. If your browser wallet is available, the register form can fill the address for you with Connect Wallet.",
  },
  {
    keywords: ["qr", "share", "link", "access"],
    text: "QR links let you share temporary document access for a wallet or a specific government record. Generate the QR from Dashboard or Government Documents, then share the code with the verifier.",
  },
  {
    keywords: ["government", "official", "record", "fraud", "ai"],
    text: "Government Documents is for official records. Upload the file with holder and authority details, then DocChain stores the proof and shows AI analysis signals such as confidence and risk.",
  },
  {
    keywords: ["password", "login", "account", "reset", "security"],
    text: "For login issues, use Forgot password on the login page. You will answer your security questions and set a new password before returning to the console.",
  },
  {
    keywords: ["language", "theme", "setting", "profile"],
    text: "Open Settings to update language, theme, profile details, notifications, privacy controls, and account preferences.",
  },
];

const getAssistantReply = (input) => {
  const normalized = input.toLowerCase();
  const match = helpAnswers.find((answer) => answer.keywords.some((keyword) => normalized.includes(keyword)));
  if (match) return match.text;

  return "I can help with document upload, verification, wallet setup, QR sharing, government records, account recovery, and settings. Try asking one of those in a little more detail.";
};

const HelpChatbot = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([starterMessage]);
  const inputRef = useRef(null);
  const suggestions = useMemo(() => {
    const translatedSuggestions = t("chat.suggestions", { returnObjects: true });
    return Array.isArray(translatedSuggestions) ? translatedSuggestions : [];
  }, [t]);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setMessages((current) => [
      ...current,
      { role: "user", text: trimmed },
      { role: "assistant", text: getAssistantReply(trimmed) },
    ]);
    setInput("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="help-chatbot">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            className="chat-panel"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            aria-label={t("chat.title")}
          >
            <div className="chat-header">
              <span className="chat-avatar"><Bot size={20} /></span>
              <div>
                <h3>{t("chat.title")}</h3>
                <p>{t("chat.subtitle")}</p>
              </div>
              <button type="button" className="chat-icon-button" onClick={() => setIsOpen(false)} aria-label={t("chat.close")}>
                <X size={18} />
              </button>
            </div>

            <div className="chat-messages" aria-live="polite">
              {messages.map((message, index) => (
                <div className={`chat-bubble ${message.role === "user" ? "chat-bubble-user" : "chat-bubble-assistant"}`} key={`${message.role}-${index}`}>
                  {message.role === "assistant" && <Sparkles size={14} />}
                  <span>{message.text}</span>
                </div>
              ))}
            </div>

            <div className="chat-suggestions">
              {suggestions.map((suggestion) => (
                <button type="button" key={suggestion} onClick={() => sendMessage(suggestion)}>
                  {suggestion}
                </button>
              ))}
            </div>

            <form className="chat-input-row" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={t("chat.placeholder")}
                aria-label={t("chat.placeholder")}
              />
              <button type="submit" aria-label={t("chat.send")}>
                <Send size={18} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="chat-fab"
        onClick={() => {
          setIsOpen((value) => !value);
          window.setTimeout(() => inputRef.current?.focus(), 120);
        }}
        whileHover={{ y: -3, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        aria-label={isOpen ? t("chat.close") : t("chat.open")}
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
      </motion.button>
    </div>
  );
};

export default HelpChatbot;
