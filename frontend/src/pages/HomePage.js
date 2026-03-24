import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Mic, MicOff, ArrowRight, Search, Thermometer, Brain, Wind, Activity,
  AlertCircle, HeartPulse, Zap
} from "lucide-react";
import axios from "axios";
import {
  getTranslation, getGreeting, extractKeywords,
  getDeviceId, getProfile, languageOptions
} from "../utils/translations";
import AnalysisDashboard from "../components/AnalysisDashboard";
import ScanningAnimation from "../components/ScanningAnimation";
import HealthReport from "../components/HealthReport";
import InfoMarquee from "../components/InfoMarquee";

const API = process.env.REACT_APP_BACKEND_URL;

const getTodayString = () =>
  new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const symptomCategories = [
  {
    name: "Fever & Cold",
    tag: "Common",
    desc: "Headache, fever, runny nose",
    symptoms: "fever, headache, runny nose, body ache",
    bg: "#FF9F0A",
    tagBg: "rgba(255,255,255,0.28)",
    icon: Thermometer,
    iconBg: "rgba(255,255,255,0.22)",
  },
  {
    name: "Head Pain",
    tag: "Frequent",
    desc: "Migraine, dizziness, nausea",
    symptoms: "headache, dizziness, nausea, migraine",
    bg: "#7C6FF7",
    tagBg: "rgba(255,255,255,0.28)",
    icon: Brain,
    iconBg: "rgba(255,255,255,0.22)",
  },
  {
    name: "Digestive",
    tag: "Mild",
    desc: "Nausea, bloating, pain",
    symptoms: "stomach pain, nausea, bloating, diarrhea",
    bg: "#34C759",
    tagBg: "rgba(255,255,255,0.28)",
    icon: Activity,
    iconBg: "rgba(255,255,255,0.22)",
  },
  {
    name: "Respiratory",
    tag: "Alert",
    desc: "Cough, chest, breathing",
    symptoms: "cough, shortness of breath, chest pain, wheezing",
    bg: "#32ADE6",
    tagBg: "rgba(255,255,255,0.28)",
    icon: Wind,
    iconBg: "rgba(255,255,255,0.22)",
  },
  {
    name: "Body Pain",
    tag: "Moderate",
    desc: "Muscle ache, fatigue, weakness",
    symptoms: "body pain, muscle ache, fatigue, weakness",
    bg: "#FF375F",
    tagBg: "rgba(255,255,255,0.28)",
    icon: Zap,
    iconBg: "rgba(255,255,255,0.22)",
  },
  {
    name: "Heart & BP",
    tag: "Serious",
    desc: "Palpitations, dizziness, pressure",
    symptoms: "chest pain, palpitations, high blood pressure, dizziness",
    bg: "#30B0C7",
    tagBg: "rgba(255,255,255,0.28)",
    icon: HeartPulse,
    iconBg: "rgba(255,255,255,0.22)",
  },
];

const HomePage = () => {
  const [profile] = useState(getProfile);
  const [selectedLanguage, setSelectedLanguage] = useState("english");
  const [symptomsText, setSymptomsText] = useState("");
  const [keywords, setKeywords] = useState([]);
  const [showDashboard, setShowDashboard] = useState(false);
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showReport, setShowReport] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);
  const t = useCallback((key) => getTranslation(selectedLanguage, key), [selectedLanguage]);

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setError(t("mic_not_supported")); return; }
    const recognition = new SR();
    const langOpt = languageOptions.find((l) => l.code === selectedLanguage);
    recognition.lang = langOpt?.speechCode || "en-US";
    recognition.interimResults = true;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join("");
      setSymptomsText(text);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.start();
    recognitionRef.current = recognition;
  };

  const stopListening = () => { recognitionRef.current?.stop(); setIsListening(false); };

  const handleStartAnalysing = () => {
    if (!symptomsText.trim()) { setError(t("no_symptoms")); return; }
    setError("");
    const extracted = extractKeywords(symptomsText);
    setKeywords(extracted.length ? extracted : [symptomsText]);
    setShowDashboard(true);
  };

  const handleAnalyse = async (symptoms) => {
    setShowDashboard(false);
    setIsAnalysing(true);
    setError("");
    try {
      const resp = await axios.post(`${API}/api/analyze`, {
        symptoms_text: symptomsText,
        symptoms,
        language: selectedLanguage,
        user_name: profile.name || "User",
        device_id: getDeviceId(),
      });
      setAnalysisResult(resp.data);
      setShowReport(true);
    } catch (err) {
      setError(t("error_analyse"));
    } finally {
      setIsAnalysing(false);
    }
  };

  const handleCloseReport = () => {
    setShowReport(false);
    setAnalysisResult(null);
    setSymptomsText("");
    setKeywords([]);
  };

  return (
    <div className="min-h-screen bg-[#F3EDF8] pb-28 md:pb-12">
      {/* === TOP BAR === */}
      <div className="px-5 pt-6 pb-2 flex items-center justify-between md:max-w-lg md:mx-auto">
        <Link to="/profile" data-testid="profile-avatar-link">
          <motion.div className="flex items-center gap-3" whileTap={{ scale: 0.94 }}>
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-200/60 flex-shrink-0">
              <span className="text-white font-black text-lg">
                {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
              </span>
            </div>
            <div>
              <p className="text-xs text-[#8E8E93] font-medium leading-none">Hello,</p>
              <p className="font-extrabold text-[#1C1C1E] text-base leading-tight" style={{ fontFamily: "Manrope" }} data-testid="greeting-text">
                {profile.name || "Guest"}
              </p>
            </div>
          </motion.div>
        </Link>
        <div className="text-right">
          <p className="text-xs text-[#8E8E93]">Today</p>
          <p className="text-sm font-bold text-[#1C1C1E]">{getTodayString()}</p>
        </div>
      </div>

      <div className="px-5 md:max-w-lg md:mx-auto space-y-5 pt-1">
        {/* === HERO CARD === */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative rounded-[28px] overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #7C6FF7 0%, #5B52E0 60%, #4A3FC8 100%)",
            minHeight: "170px",
            padding: "22px 20px",
          }}
        >
          <div className="hero-circle-1" />
          <div className="hero-circle-2" />
          <div className="hero-circle-3" />
          <div className="relative z-10">
            <span className="text-white/70 text-xs font-semibold tracking-wide">AI Health Assistant</span>
            <h2
              className="text-white font-black leading-none mt-1 tracking-tight"
              style={{ fontFamily: "Manrope", fontSize: "28px" }}
            >
              Daily<br />Health<br />Check
            </h2>
            <p className="text-white/70 text-xs mt-2 max-w-[190px] leading-relaxed">
              Analyse your symptoms & get accurate AI-powered insights
            </p>
          </div>
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute right-5 bottom-5 w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.22)" }}
          >
            <Activity size={28} className="text-white" />
          </motion.div>
        </motion.div>

        {/* === LANGUAGE SELECTOR (Day-Strip) === */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <p className="text-xs font-bold text-[#8E8E93] uppercase tracking-widest mb-3">Language</p>
          <div className="flex gap-4" data-testid="language-selector">
            {languageOptions.map((lang) => {
              const isActive = selectedLanguage === lang.code;
              const nativeChars = { english: "EN", telugu: "తె", hindi: "हि", tamil: "த" };
              const shortLabels = { english: "Eng", telugu: "Tel", hindi: "Hin", tamil: "Tam" };
              return (
                <motion.div
                  key={lang.code}
                  whileTap={{ scale: 0.88 }}
                  className="flex flex-col items-center gap-1.5 cursor-pointer"
                  onClick={() => setSelectedLanguage(lang.code)}
                  data-testid={`language-${lang.code}`}
                >
                  <span className="text-xs font-semibold text-[#8E8E93]">{shortLabels[lang.code]}</span>
                  <motion.div
                    layout
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
                      isActive ? "bg-[#1C1C1E] text-white shadow-lg shadow-black/20" : "bg-white text-[#1C1C1E] shadow-sm"
                    }`}
                    style={{ fontFamily: lang.code !== "english" ? "IBM Plex Sans" : "Manrope" }}
                  >
                    {nativeChars[lang.code]}
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* === QUICK ANALYSIS CARDS === */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="font-extrabold text-[#1C1C1E] text-lg mb-3" style={{ fontFamily: "Manrope" }}>
            Quick Analysis
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {symptomCategories.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <motion.div
                  key={i}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSymptomsText(cat.symptoms)}
                  className="relative rounded-[24px] overflow-hidden cursor-pointer health-card"
                  style={{ background: cat.bg, minHeight: "115px", padding: "14px" }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.06 }}
                  data-testid={`category-${cat.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <span
                    className="inline-block text-xs font-bold text-white px-2.5 py-1 rounded-full mb-2"
                    style={{ background: cat.tagBg }}
                  >
                    {cat.tag}
                  </span>
                  <h4 className="font-extrabold text-white text-sm leading-tight" style={{ fontFamily: "Manrope" }}>
                    {cat.name}
                  </h4>
                  <p className="text-white/70 text-xs mt-1 leading-snug pr-8">{cat.desc}</p>
                  <div className="cat-icon-badge" style={{ background: cat.iconBg }}>
                    <Icon size={18} className="text-white" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* === SYMPTOM SEARCH === */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <div className="relative flex items-start gap-2 bg-white rounded-[22px] p-4 shadow-sm border border-purple-100/60">
            <Search size={17} className="text-[#8E8E93] mt-0.5 flex-shrink-0" />
            <textarea
              value={symptomsText}
              onChange={(e) => setSymptomsText(e.target.value)}
              placeholder={t("search_placeholder")}
              className="flex-1 resize-none bg-transparent text-[#1C1C1E] text-sm placeholder-[#C7C7CC] outline-none min-h-[56px] leading-relaxed"
              rows={2}
              data-testid="symptoms-input"
            />
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={isListening ? stopListening : startListening}
              className={`relative flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                isListening ? "bg-red-100 text-red-500 mic-pulse" : "bg-[#F3EDF8] text-[#7C6FF7] hover:bg-purple-100"
              }`}
              data-testid="mic-button"
            >
              {isListening ? <MicOff size={17} /> : <Mic size={17} />}
            </motion.button>
          </div>
          {isListening && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-[#7C6FF7] font-semibold mt-2 text-center"
            >
              {t("speak_now")}
            </motion.p>
          )}
        </motion.div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm"
              data-testid="error-message"
            >
              <AlertCircle size={15} />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* === START ANALYSING BUTTON === */}
        <motion.button
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleStartAnalysing}
          disabled={!symptomsText.trim()}
          className="w-full flex items-center justify-center gap-3 py-4 text-white font-extrabold text-base rounded-[22px] shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: !symptomsText.trim()
              ? "#A8A8B3"
              : "linear-gradient(135deg, #7C6FF7, #5B52E0)",
            boxShadow: symptomsText.trim() ? "0 8px 30px rgba(124, 111, 247, 0.4)" : "none",
            fontFamily: "Manrope",
          }}
          data-testid="start-analysing-btn"
        >
          {t("start_analysing")}
          <ArrowRight size={18} />
        </motion.button>

        {/* === HEALTH TIPS MARQUEE === */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }}>
          <p className="text-xs font-bold text-[#8E8E93] uppercase tracking-widest mb-2">Health Tips</p>
          <InfoMarquee />
        </motion.div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showDashboard && (
          <AnalysisDashboard
            keywords={keywords}
            language={selectedLanguage}
            onAnalyse={handleAnalyse}
            onClose={() => setShowDashboard(false)}
          />
        )}
      </AnimatePresence>

      {isAnalysing && <ScanningAnimation language={selectedLanguage} />}

      <AnimatePresence>
        {showReport && analysisResult && (
          <HealthReport
            result={analysisResult}
            language={selectedLanguage}
            userName={profile.name || "User"}
            onClose={handleCloseReport}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default HomePage;
