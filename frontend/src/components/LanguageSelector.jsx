import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Languages, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LANGUAGES } from "../i18n/languages.js";

const LanguageSelector = ({ value, onChange, disabled = false }) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");

  const filteredLanguages = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return LANGUAGES;
    return LANGUAGES.filter((language) =>
      `${language.name} ${language.nativeName}`.toLowerCase().includes(normalized)
    );
  }, [query]);

  return (
    <div className="language-selector" aria-label={t("settings.languageTitle")}>
      <label className="search-control">
        <Search size={17} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`${t("common.search")} ${t("common.language").toLowerCase()}`} />
      </label>
      <div className="language-grid" role="listbox" aria-label={t("common.language")}>
        {filteredLanguages.map((language) => (
          <motion.button
            type="button"
            key={language.code}
            className={`language-option ${value === language.code ? "active" : ""}`}
            onClick={() => onChange(language.code)}
            disabled={disabled}
            whileHover={{ y: disabled ? 0 : -2 }}
            whileTap={{ scale: disabled ? 1 : 0.98 }}
          >
            <Languages size={18} />
            <span>
              <strong>{language.nativeName}</strong>
              <small>{language.name}</small>
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default LanguageSelector;
