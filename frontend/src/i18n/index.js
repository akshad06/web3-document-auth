import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { getLanguage } from "./languages.js";
import { resources } from "./resources.js";

const storedLanguage = localStorage.getItem("languagePreference") || "en";

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: storedLanguage,
    fallbackLng: "en",
    interpolation: { escapeValue: false },
    returnNull: false,
  });

const applyDocumentLanguage = (languageCode) => {
  const language = getLanguage(languageCode);
  document.documentElement.lang = language.code;
  document.documentElement.dir = language.dir;
};

applyDocumentLanguage(storedLanguage);
i18n.on("languageChanged", applyDocumentLanguage);

export default i18n;
