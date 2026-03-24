import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Utensils, XCircle, Shield, Clock, ChevronLeft, ChevronRight, User, AlertTriangle, TrendingUp } from "lucide-react";
import { getTranslation } from "../utils/translations";
import HospitalRecommendation from "./HospitalRecommendation";

const SEVERITY_CONFIG = {
  low:      { label: "Low Risk",      bg: "#C2FFD2", text: "#0A5C23", icon: "🟢" },
  moderate: { label: "Moderate Risk", bg: "#FFE8B0", text: "#7A3F00", icon: "🟡" },
  high:     { label: "High Risk",     bg: "#FFD0D0", text: "#7A0000", icon: "🔴" },
};

const LEVEL_CONFIG = {
  green:  { bg: "#C2FFD2", text: "#0A5C23", dot: "#34C759", label: "Mild" },
  orange: { bg: "#FFE8B0", text: "#7A3F00", dot: "#FF9F0A", label: "Moderate" },
  red:    { bg: "#FFD0D0", text: "#7A0000", dot: "#FF375F", label: "Severe" },
};

const CircularScore = ({ score, level }) => {
  const colors = { green: "#34C759", orange: "#FF9F0A", red: "#FF375F" };
  const color = colors[level] || "#7C6FF7";
  const r = 38, circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <svg width="88" height="88" viewBox="0 0 88 88">
      <circle cx="44" cy="44" r={r} fill="none" stroke="#EDE8F5" strokeWidth="7" />
      <motion.circle cx="44" cy="44" r={r} fill="none" stroke={color} strokeWidth="7"
        strokeDasharray={circ} strokeLinecap="round"
        style={{ transformOrigin: "50% 50%", rotate: "-90deg" }}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.4 }}
      />
      <text x="44" y="40" textAnchor="middle" fontSize="14" fontWeight="800" fill={color} fontFamily="IBM Plex Mono">{score}%</text>
      <text x="44" y="53" textAnchor="middle" fontSize="7" fill="#8E8E93" fontFamily="IBM Plex Sans">MATCH</text>
    </svg>
  );
};

const DiseaseCard = ({ disease, language }) => {
  const t = k => getTranslation(language, k);
  const lc = LEVEL_CONFIG[disease.indication_level] || LEVEL_CONFIG.orange;
  const sv = SEVERITY_CONFIG[disease.severity || "moderate"];

  return (
    <div className="bg-white rounded-[24px] overflow-hidden shadow-sm" data-testid="disease-card">
      {/* Header */}
      <div className="flex items-start justify-between p-4" style={{ background: lc.bg }}>
        <div className="flex-1 min-w-0 pr-3">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: lc.dot }} />
            <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: lc.text }}>
              {lc.label} · Indication
            </span>
            {sv && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: sv.bg, color: sv.text }}>
                {sv.icon} {sv.label}
              </span>
            )}
          </div>
          <h3 className="font-extrabold text-base leading-tight" style={{ color: lc.text, fontFamily: "Manrope" }}>
            {disease.name}
          </h3>
          {disease.specialist_type && (
            <p className="text-xs mt-1 font-semibold" style={{ color: lc.text + "99" }}>
              See: {disease.specialist_type}
            </p>
          )}
        </div>
        <CircularScore score={disease.confidence_score || 72} level={disease.indication_level} />
      </div>

      <div className="p-4 space-y-3">
        {/* Description */}
        <p className="text-sm text-slate-600 leading-relaxed">{disease.description}</p>

        {/* Foods */}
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
              <XCircle size={12} className="text-red-500" />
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
                <span className="font-extrabold text-purple-400 flex-shrink-0 w-3">{i + 1}.</span>{p}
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
    </div>
  );
};

export const HealthReport = ({ result, language, userName, onNewAnalysis }) => {
  const t = k => getTranslation(language, k);
  const diseases = result?.predicted_diseases || [];
  const [activeTab, setActiveTab] = useState(0);
  const overallSev = SEVERITY_CONFIG[result?.overall_severity || "low"];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      data-testid="health-report"
    >
      {/* Report header */}
      <div className="bg-white rounded-[24px] p-4 shadow-sm mb-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp size={16} className="text-[#7C6FF7]" />
              <h2 className="font-extrabold text-[#1C1C1E] text-base" style={{ fontFamily: "Manrope" }}>
                {t("report_title")}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <User size={11} className="text-slate-400" />
              <p className="text-xs text-slate-500">{userName} · {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {overallSev && (
              <span className="text-xs font-extrabold px-3 py-1 rounded-full"
                style={{ background: overallSev.bg, color: overallSev.text }}>
                {overallSev.icon} {overallSev.label}
              </span>
            )}
          </div>
        </div>

        {/* Analysis insights */}
        {result?.analysis_insights && (
          <div className="mt-3 p-3 rounded-[14px]" style={{ background: "#E8E4FF" }}>
            <p className="text-xs text-purple-800 leading-relaxed">
              <strong className="font-extrabold">AI Insight: </strong>{result.analysis_insights}
            </p>
          </div>
        )}

        {/* Corrected symptoms */}
        {result?.corrected_symptoms?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {result.corrected_symptoms.map((kw, i) => (
              <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: "#E8E4FF", color: "#7C6FF7" }}>{kw}</span>
            ))}
          </div>
        )}
      </div>

      {/* Disease tabs */}
      {diseases.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
          {diseases.map((d, i) => (
            <motion.button key={i} whileTap={{ scale: 0.93 }}
              onClick={() => setActiveTab(i)}
              className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-extrabold transition-all"
              style={activeTab === i ? { background: "#1C1C1E", color: "#fff" } : { background: "#fff", color: "#3C3C43" }}
              data-testid={`disease-tab-${i}`}
            >
              {i + 1}. {d.name?.split(" ").slice(0, 3).join(" ")}
            </motion.button>
          ))}
        </div>
      )}

      {/* Active disease card */}
      <AnimatePresence mode="wait">
        {diseases[activeTab] && (
          <motion.div key={activeTab}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="mb-4"
          >
            <DiseaseCard disease={diseases[activeTab]} language={language} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prev/Next */}
      {diseases.length > 1 && (
        <div className="flex items-center justify-between mb-4">
          <motion.button whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab(p => Math.max(0, p - 1))}
            disabled={activeTab === 0}
            className="flex items-center gap-1 px-4 py-2 bg-white rounded-full text-sm font-bold text-[#1C1C1E] disabled:opacity-40 shadow-sm"
            data-testid="prev-disease">
            <ChevronLeft size={14} /> Prev
          </motion.button>
          <span className="text-xs text-slate-400">{activeTab + 1} / {diseases.length}</span>
          <motion.button whileTap={{ scale: 0.9 }}
            onClick={() => setActiveTab(p => Math.min(diseases.length - 1, p + 1))}
            disabled={activeTab === diseases.length - 1}
            className="flex items-center gap-1 px-4 py-2 bg-white rounded-full text-sm font-bold text-[#1C1C1E] disabled:opacity-40 shadow-sm"
            data-testid="next-disease">
            Next <ChevronRight size={14} />
          </motion.button>
        </div>
      )}

      {/* Hospital Recommendation */}
      {diseases[activeTab] && (
        <div className="mb-4">
          <HospitalRecommendation
            diseaseName={diseases[activeTab].name}
            specialistType={diseases[activeTab].specialist_type}
          />
        </div>
      )}

      {/* New Analysis */}
      <motion.button whileTap={{ scale: 0.97 }} onClick={onNewAnalysis}
        className="w-full flex items-center justify-center gap-2 py-4 text-white font-extrabold rounded-[22px] mb-4"
        style={{ background: "linear-gradient(135deg, #7C6FF7, #5B52E0)", fontFamily: "Manrope",
          boxShadow: "0 8px 28px rgba(124,111,247,0.38)" }}
        data-testid="new-analysis-btn">
        <X size={16} />
        {t("new_analysis")}
      </motion.button>
    </motion.div>
  );
};

export default HealthReport;
