import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { languageOptions } from "../utils/translations";

const langIcons = {
  english: "🇺🇸",
  telugu: "తె",
  hindi: "हि",
  tamil: "த",
};

export const LanguageSelector = ({ selected, onSelect }) => {
  return (
    <div
      className="inline-flex items-center gap-1 p-1.5 rounded-2xl border border-slate-200 bg-white shadow-sm"
      data-testid="language-selector"
    >
      {languageOptions.map((lang) => {
        const isActive = selected === lang.code;
        return (
          <motion.button
            key={lang.code}
            onClick={() => onSelect(lang.code)}
            whileTap={{ scale: 0.92 }}
            className="relative flex flex-col items-center justify-center w-16 h-14 rounded-xl text-xs font-semibold transition-colors"
            data-testid={`language-${lang.code}`}
            style={{ fontFamily: 'Manrope' }}
          >
            <AnimatePresence>
              {isActive && (
                <motion.div
                  layoutId="lang-pill"
                  className="absolute inset-0 bg-blue-600 rounded-xl"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </AnimatePresence>
            <span
              className="relative z-10 text-base leading-none mb-0.5"
              style={{ fontFamily: lang.code === 'english' ? 'inherit' : 'IBM Plex Sans' }}
            >
              {langIcons[lang.code]}
            </span>
            <span className={`relative z-10 text-[10px] font-bold tracking-wide ${isActive ? "text-white" : "text-slate-600"}`}>
              {lang.label.toUpperCase().substring(0, 3)}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default LanguageSelector;
