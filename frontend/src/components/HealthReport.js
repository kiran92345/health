import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Utensils, XCircle, Shield, Clock, MapPin, ChevronLeft, ChevronRight, User } from "lucide-react";
import { getTranslation } from "../utils/translations";
import DoctorMap from "./DoctorMap";

const levelColors = {
  green: { bg: "#C2FFD2", text: "#0A5C23", border: "#AEF4BF", dot: "#34C759", label: "Mild" },
  orange: { bg: "#FFE8B0", text: "#7A3F00", border: "#FFD48F", dot: "#FF9F0A", label: "Moderate" },
  red: { bg: "#FFD0D0", text: "#7A0000", border: "#FFC0C0", dot: "#FF375F", label: "Severe" },
};

const CircularScore = ({ score, level }) => {
  const dotColors = { green: "#34C759", orange: "#FF9F0A", red: "#FF375F" };
  const color = dotColors[level] || "#7C6FF7";
  const r = 38;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <svg width="90" height="90" viewBox="0 0 90 90">
      <circle cx="45" cy="45" r={r} fill="none" stroke="#EDE8F5" strokeWidth="7" />
      <motion.circle
        cx="45" cy="45" r={r}
        fill="none" stroke={color} strokeWidth="7"
        strokeDasharray={circ} strokeLinecap="round"
        className="progress-circle"
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
      />
      <text x="45" y="41" textAnchor="middle" fontSize="14" fontWeight="800" fill={color} fontFamily="IBM Plex Mono">{score}%</text>
      <text x="45" y="54" textAnchor="middle" fontSize="7" fill="#8E8E93" fontFamily="IBM Plex Sans">CONFIDENCE</text>
    </svg>
  );
};

const DiseaseCard = ({ disease, language }) => {
  const t = (k) => getTranslation(language, k);
  const level = disease.indication_level || "orange";
  const c = levelColors[level] || levelColors.orange;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-[24px] overflow-hidden shadow-sm"
      data-testid="disease-card"
    >
      {/* Header band */}
      <div className="flex items-center justify-between p-4" style={{ background: c.bg }}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ background: c.dot }} />
            <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: c.text }}>
              {c.label} · Indication
            </span>
          </div>
          <h3
            className="font-extrabold text-base leading-tight pr-4"
            style={{ color: c.text, fontFamily: "Manrope" }}
          >
            {disease.name}
          </h3>
        </div>
        <CircularScore score={disease.confidence_score || 75} level={level} />
      </div>

      <div className="p-4 space-y-3">
        <p className="text-sm text-[#3C3C43] leading-relaxed">{disease.description}</p>

        {/* Foods grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[18px] p-3.5" style={{ background: "#C2FFD2" }}>
            <div className="flex items-center gap-1.5 mb-2">
              <Utensils size={12} className="text-green-700" />
              <span className="text-xs font-extrabold text-green-800">{t("foods_eat")}</span>
            </div>
            <ul className="space-y-1">
              {(disease.foods_to_eat || []).slice(0, 5).map((f, i) => (
                <li key={i} className="text-xs text-green-900 flex items-start gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />{f}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[18px] p-3.5" style={{ background: "#FFD0D0" }}>
            <div className="flex items-center gap-1.5 mb-2">
              <XCircle size={12} className="text-red-600" />
              <span className="text-xs font-extrabold text-red-700">{t("foods_avoid")}</span>
            </div>
            <ul className="space-y-1">
              {(disease.foods_to_avoid || []).slice(0, 4).map((f, i) => (
                <li key={i} className="text-xs text-red-800 flex items-start gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />{f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Precautions */}
        <div className="rounded-[18px] p-3.5" style={{ background: "#E8E4FF" }}>
          <div className="flex items-center gap-1.5 mb-2">
            <Shield size={12} className="text-purple-600" />
            <span className="text-xs font-extrabold text-purple-800">{t("precautions")}</span>
          </div>
          <ul className="space-y-1.5">
            {(disease.precautions || []).map((p, i) => (
              <li key={i} className="text-xs text-purple-900 flex items-start gap-1.5">
                <span className="font-extrabold text-purple-400 flex-shrink-0">{i + 1}.</span>{p}
              </li>
            ))}
          </ul>
        </div>

        {/* When to consult */}
        <div className="rounded-[18px] p-3.5" style={{ background: "#FFE8B0" }}>
          <div className="flex items-center gap-1.5 mb-2">
            <Clock size={12} className="text-orange-600" />
            <span className="text-xs font-extrabold text-orange-800">{t("consult_when")}</span>
          </div>
          <p className="text-xs text-orange-900 leading-relaxed">{disease.when_to_consult_doctor}</p>
        </div>
      </div>
    </motion.div>
  );
};

export const HealthReport = ({ result, language, userName, onClose }) => {
  const t = (k) => getTranslation(language, k);
  const diseases = result?.predicted_diseases || [];
  const [activeTab, setActiveTab] = useState(0);
  const [showMap, setShowMap] = useState(false);

  return (
    <motion.div
      className="fixed inset-0 z-40 bg-[#F3EDF8] overflow-y-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      data-testid="health-report"
    >
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-[#F3EDF8]/95 backdrop-blur-xl px-5 py-4 md:max-w-lg md:mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-[#1C1C1E] text-lg" style={{ fontFamily: "Manrope" }}>
              {t("report_title")}
            </h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <User size={11} className="text-[#8E8E93]" />
              <p className="text-xs text-[#8E8E93]">{userName} · {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="flex items-center gap-1.5 text-sm text-[#7C6FF7] font-bold bg-white px-4 py-2 rounded-full shadow-sm"
            data-testid="close-report"
          >
            <X size={14} />
            {t("new_analysis")}
          </motion.button>
        </div>
      </div>

      <div className="px-5 pb-32 md:pb-12 md:max-w-lg md:mx-auto space-y-4">
        {/* Keywords */}
        {result?.keywords?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {result.keywords.map((kw, i) => (
              <span key={i} className="text-xs font-semibold px-3 py-1 rounded-full" style={{ background: "#E8E4FF", color: "#7C6FF7" }}>{kw}</span>
            ))}
          </div>
        )}

        {/* Disease tabs */}
        {diseases.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {diseases.map((d, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.93 }}
                onClick={() => setActiveTab(i)}
                className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-extrabold transition-all"
                style={activeTab === i
                  ? { background: "#1C1C1E", color: "#FFFFFF" }
                  : { background: "#FFFFFF", color: "#3C3C43" }
                }
                data-testid={`disease-tab-${i}`}
              >
                {i + 1}. {d.name?.split(" ").slice(0, 2).join(" ")}
              </motion.button>
            ))}
          </div>
        )}

        {/* Active disease card */}
        <AnimatePresence mode="wait">
          {diseases[activeTab] && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              <DiseaseCard disease={diseases[activeTab]} language={language} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        {diseases.length > 1 && (
          <div className="flex items-center justify-between">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setActiveTab((p) => Math.max(0, p - 1))}
              disabled={activeTab === 0}
              className="flex items-center gap-1 px-4 py-2 bg-white rounded-full text-sm font-bold text-[#1C1C1E] disabled:opacity-40 shadow-sm"
              data-testid="prev-disease"
            >
              <ChevronLeft size={15} /> Prev
            </motion.button>
            <span className="text-xs text-[#8E8E93] font-medium">{activeTab + 1} / {diseases.length}</span>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setActiveTab((p) => Math.min(diseases.length - 1, p + 1))}
              disabled={activeTab === diseases.length - 1}
              className="flex items-center gap-1 px-4 py-2 bg-white rounded-full text-sm font-bold text-[#1C1C1E] disabled:opacity-40 shadow-sm"
              data-testid="next-disease"
            >
              Next <ChevronRight size={15} />
            </motion.button>
          </div>
        )}

        {/* Find Doctor */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowMap(true)}
          className="w-full flex items-center justify-center gap-2.5 py-4 text-white font-extrabold rounded-[22px] shadow-lg"
          style={{ background: "linear-gradient(135deg, #7C6FF7, #5B52E0)", fontFamily: "Manrope" }}
          data-testid="find-doctor-btn"
        >
          <MapPin size={18} />
          {t("find_doctor")}
        </motion.button>
      </div>

      <AnimatePresence>
        {showMap && <DoctorMap disease={diseases[activeTab]?.name || ""} onClose={() => setShowMap(false)} />}
      </AnimatePresence>
    </motion.div>
  );
};

export default HealthReport;
