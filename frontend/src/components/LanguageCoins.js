import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const COINS = [
  {
    code: "english", label: "English",
    img: "https://customer-assets.emergentagent.com/job_symptom-analyzer-30/artifacts/c47iuano_English.png",
    ring: "#5B8DC8", glow: "rgba(91,141,200,0.5)"
  },
  {
    code: "hindi", label: "Hindi",
    img: "https://customer-assets.emergentagent.com/job_symptom-analyzer-30/artifacts/es4a0s9s_Hindi%20(1).png",
    ring: "#C8A96E", glow: "rgba(200,169,110,0.5)"
  },
  {
    code: "tamil", label: "Tamil",
    img: "https://customer-assets.emergentagent.com/job_symptom-analyzer-30/artifacts/y9kjlovm_Tamil%20(1).png",
    ring: "#A89070", glow: "rgba(168,144,112,0.5)"
  },
  {
    code: "telugu", label: "Telugu",
    img: "https://customer-assets.emergentagent.com/job_symptom-analyzer-30/artifacts/2gf99hh6_Telugu%20(1).png",
    ring: "#40B0C8", glow: "rgba(64,176,200,0.5)"
  },
];

export const LanguageCoins = ({ selected, onSelect }) => {
  return (
    <div className="flex justify-center items-end gap-4 sm:gap-8 flex-wrap" data-testid="language-selector">
      {COINS.map((coin) => {
        const isActive = selected === coin.code;
        return (
          <motion.div
            key={coin.code}
            className="flex flex-col items-center gap-2 cursor-pointer"
            whileTap={{ scale: 0.88 }}
            onClick={() => onSelect(coin.code)}
            data-testid={`language-${coin.code}`}
          >
            <motion.div
              animate={isActive ? {
                scale: 1.1,
                filter: `drop-shadow(0 0 12px ${coin.glow})`,
              } : {
                scale: 0.92,
                filter: "drop-shadow(0 0 0px transparent)",
              }}
              transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
              className="relative"
            >
              {/* Selection ring */}
              {isActive && (
                <motion.div
                  layoutId="coin-ring"
                  className="absolute inset-[-4px] rounded-full"
                  style={{ border: `3px solid ${coin.ring}`, boxShadow: `0 0 16px ${coin.glow}` }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                />
              )}
              <div
                className="overflow-hidden rounded-full"
                style={{ width: 80, height: 80 }}
              >
                <img
                  src={coin.img}
                  alt={coin.label}
                  className="w-full h-full object-cover"
                  style={{ borderRadius: "50%" }}
                />
              </div>
            </motion.div>
            <span
              className="text-xs font-extrabold tracking-wide transition-colors"
              style={{
                color: isActive ? coin.ring : "rgba(255,255,255,0.6)",
                fontFamily: "Manrope",
              }}
            >
              {coin.label.toUpperCase()}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
};

export default LanguageCoins;
