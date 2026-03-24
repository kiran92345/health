import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Utensils, XCircle, Shield, Clock, MapPin, ChevronLeft, ChevronRight, User } from "lucide-react";
import { getTranslation } from "../utils/translations";
import DoctorMap from "./DoctorMap";

const indicationColors = {
  green: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", dot: "bg-green-500", label: "Mild" },
  orange: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", dot: "bg-orange-500", label: "Moderate" },
  red: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", dot: "bg-red-500", label: "Severe" },
};

const CircularScore = ({ score, level }) => {
  const colors = { green: "#10B981", orange: "#F59E0B", red: "#EF4444" };
  const color = colors[level] || "#0284C7";
  const r = 40;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  return (
    <svg width="96" height="96" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r={r} fill="none" stroke="#E2E8F0" strokeWidth="8" />
      <motion.circle
        cx="50" cy="50" r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={circ}
        strokeLinecap="round"
        className="progress-circle"
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
      />
      <text x="50" y="46" textAnchor="middle" fontSize="14" fontWeight="700" fill={color} fontFamily="IBM Plex Mono">
        {score}%
      </text>
      <text x="50" y="60" textAnchor="middle" fontSize="8" fill="#94A3B8" fontFamily="IBM Plex Sans">
        CONFIDENCE
      </text>
    </svg>
  );
};

const DiseaseCard = ({ disease, index, language }) => {
  const t = (key) => getTranslation(language, key);
  const level = disease.indication_level || "orange";
  const colors = indicationColors[level] || indicationColors.orange;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm"
      data-testid={`disease-card-${index}`}
    >
      {/* Disease Header */}
      <div className={`flex items-center justify-between p-4 ${colors.bg} border-b ${colors.border}`}>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full ${colors.dot}`} />
            <span className={`text-xs font-bold uppercase tracking-wider ${colors.text}`}>
              {colors.label} — {t("indication")}
            </span>
          </div>
          <h3 className="font-bold text-slate-800 text-base leading-tight" style={{ fontFamily: "Manrope" }}>
            {disease.name}
          </h3>
        </div>
        <CircularScore score={disease.confidence_score || 75} level={level} />
      </div>

      <div className="p-4 space-y-4">
        {/* Description */}
        <p className="text-sm text-slate-600 leading-relaxed">{disease.description}</p>

        {/* Foods grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Foods to eat */}
          <div className="bg-green-50 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-2">
              <Utensils size={13} className="text-green-600" />
              <span className="text-xs font-bold text-green-700">{t("foods_eat")}</span>
            </div>
            <ul className="space-y-1">
              {(disease.foods_to_eat || []).slice(0, 5).map((f, i) => (
                <li key={i} className="text-xs text-green-800 flex items-start gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Foods to avoid */}
          <div className="bg-red-50 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-2">
              <XCircle size={13} className="text-red-500" />
              <span className="text-xs font-bold text-red-600">{t("foods_avoid")}</span>
            </div>
            <ul className="space-y-1">
              {(disease.foods_to_avoid || []).slice(0, 4).map((f, i) => (
                <li key={i} className="text-xs text-red-700 flex items-start gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Precautions */}
        <div className="bg-blue-50 rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Shield size={13} className="text-blue-600" />
            <span className="text-xs font-bold text-blue-700">{t("precautions")}</span>
          </div>
          <ul className="space-y-1.5">
            {(disease.precautions || []).map((p, i) => (
              <li key={i} className="text-xs text-blue-800 flex items-start gap-1.5">
                <span className="text-blue-400 font-bold flex-shrink-0">{i + 1}.</span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* When to consult */}
        <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
          <div className="flex items-center gap-1.5 mb-2">
            <Clock size={13} className="text-amber-600" />
            <span className="text-xs font-bold text-amber-700">{t("consult_when")}</span>
          </div>
          <p className="text-xs text-amber-800 leading-relaxed">{disease.when_to_consult_doctor}</p>
        </div>
      </div>
    </motion.div>
  );
};

export const HealthReport = ({ result, language, userName, onClose }) => {
  const t = (key) => getTranslation(language, key);
  const diseases = result?.predicted_diseases || [];
  const [activeTab, setActiveTab] = useState(0);
  const [showMap, setShowMap] = useState(false);

  return (
    <motion.div
      className="fixed inset-0 z-40 bg-slate-50 overflow-y-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      data-testid="health-report"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-xl border-b border-slate-100 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800 text-lg" style={{ fontFamily: "Manrope" }}>
              {t("report_title")}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <User size={12} className="text-slate-400" />
              <p className="text-xs text-slate-500">{userName || "User"} &bull; {new Date().toLocaleDateString()}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-colors"
            data-testid="close-report"
          >
            <X size={14} />
            {t("new_analysis")}
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 pb-28 md:pb-8 space-y-4">
        {/* Keywords */}
        {result?.keywords?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {result.keywords.map((kw, i) => (
              <span key={i} className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                {kw}
              </span>
            ))}
          </div>
        )}

        {/* Disease tabs */}
        {diseases.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {diseases.map((d, i) => (
              <button
                key={i}
                onClick={() => setActiveTab(i)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === i ? "bg-blue-600 text-white" : "bg-white text-slate-600 border border-slate-200"
                }`}
                data-testid={`disease-tab-${i}`}
              >
                {i + 1}. {d.name?.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
          </div>
        )}

        {/* Active disease card */}
        <AnimatePresence mode="wait">
          {diseases[activeTab] && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <DiseaseCard
                disease={diseases[activeTab]}
                index={activeTab}
                language={language}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation between diseases */}
        {diseases.length > 1 && (
          <div className="flex items-center justify-between text-sm text-slate-500">
            <button
              onClick={() => setActiveTab((p) => Math.max(0, p - 1))}
              disabled={activeTab === 0}
              className="flex items-center gap-1 px-3 py-2 rounded-xl hover:bg-slate-100 disabled:opacity-40 transition-colors"
              data-testid="prev-disease"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <span className="text-xs">{activeTab + 1} of {diseases.length}</span>
            <button
              onClick={() => setActiveTab((p) => Math.min(diseases.length - 1, p + 1))}
              disabled={activeTab === diseases.length - 1}
              className="flex items-center gap-1 px-3 py-2 rounded-xl hover:bg-slate-100 disabled:opacity-40 transition-colors"
              data-testid="next-disease"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}

        {/* Find Nearest Doctor button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowMap(true)}
          className="w-full flex items-center justify-center gap-2 py-4 bg-white border-2 border-blue-200 text-blue-700 font-bold rounded-2xl hover:bg-blue-50 transition-colors shadow-sm"
          data-testid="find-doctor-btn"
        >
          <MapPin size={18} />
          {t("find_doctor")}
        </motion.button>
      </div>

      {/* Doctor Map Modal */}
      <AnimatePresence>
        {showMap && (
          <DoctorMap
            disease={diseases[activeTab]?.name || ""}
            onClose={() => setShowMap(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HealthReport;
