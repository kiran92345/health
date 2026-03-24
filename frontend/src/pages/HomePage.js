import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { User, Mic, MicOff, Search, ArrowRight, AlertCircle } from "lucide-react";
import axios from "axios";
import { getTranslation, getGreeting, extractKeywords, getDeviceId, getProfile, languageOptions } from "../utils/translations";
import LanguageSelector from "../components/LanguageSelector";
import AnalysisDashboard from "../components/AnalysisDashboard";
import ScanningAnimation from "../components/ScanningAnimation";
import HealthReport from "../components/HealthReport";
import InfoMarquee from "../components/InfoMarquee";

const API = process.env.REACT_APP_BACKEND_URL;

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
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError(t("mic_not_supported"));
      return;
    }
    const recognition = new SpeechRecognition();
    const langOption = languageOptions.find((l) => l.code === selectedLanguage);
    recognition.lang = langOption?.speechCode || "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join("");
      setSymptomsText(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.start();
    recognitionRef.current = recognition;
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const handleStartAnalysing = () => {
    if (!symptomsText.trim()) {
      setError(t("no_symptoms"));
      return;
    }
    setError("");
    const extracted = extractKeywords(symptomsText);
    setKeywords(extracted.length > 0 ? extracted : [symptomsText]);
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
      console.error("Analysis error:", err);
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

  const greeting = getGreeting(profile.name || "", selectedLanguage);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/40 to-slate-50 pb-24 md:pb-8">
      {/* Top bar */}
      <div className="px-5 pt-5 pb-2 flex items-center justify-between md:max-w-2xl md:mx-auto">
        <Link to="/profile" data-testid="profile-avatar-link">
          <motion.div
            whileTap={{ scale: 0.92 }}
            className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center shadow-md shadow-blue-200"
          >
            {profile.name ? (
              <span className="text-white font-bold text-sm">{profile.name.charAt(0).toUpperCase()}</span>
            ) : (
              <User size={18} className="text-white" />
            )}
          </motion.div>
        </Link>
        <div className="text-center">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">AI Health</span>
        </div>
        <div className="w-11" />
      </div>

      {/* Main content */}
      <div className="px-5 md:max-w-2xl md:mx-auto space-y-6 pt-2">
        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1
            className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight tracking-tight"
            style={{ fontFamily: "Manrope" }}
            data-testid="greeting-text"
          >
            {greeting}
          </h1>
          <p className="text-slate-500 text-sm mt-1">How are you feeling today?</p>
        </motion.div>

        {/* Language Selector */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col gap-2"
        >
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">Language</p>
          <LanguageSelector selected={selectedLanguage} onSelect={setSelectedLanguage} />
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative"
        >
          <div className="flex items-start gap-2 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
            <Search size={18} className="text-slate-400 mt-0.5 flex-shrink-0" />
            <textarea
              value={symptomsText}
              onChange={(e) => setSymptomsText(e.target.value)}
              placeholder={t("search_placeholder")}
              className="flex-1 resize-none bg-transparent text-slate-700 text-sm placeholder-slate-400 outline-none min-h-[60px]"
              rows={2}
              data-testid="symptoms-input"
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={isListening ? stopListening : startListening}
              className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                isListening ? "bg-red-100 text-red-500 mic-pulse" : "bg-blue-50 text-blue-600 hover:bg-blue-100"
              }`}
              data-testid="mic-button"
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </motion.button>
          </div>
          {isListening && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-blue-500 font-medium mt-2 text-center"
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
              className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm"
              data-testid="error-message"
            >
              <AlertCircle size={16} />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Start Analysing Button */}
        <motion.button
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleStartAnalysing}
          disabled={!symptomsText.trim()}
          className="w-full flex items-center justify-center gap-3 py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-base rounded-2xl shadow-lg shadow-blue-200 transition-all"
          data-testid="start-analysing-btn"
        >
          {t("start_analysing")}
          <ArrowRight size={18} />
        </motion.button>

        {/* Health Tips Marquee */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="rounded-2xl overflow-hidden"
        >
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest mb-2 px-1">
            Health Tips
          </p>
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
