import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, GripVertical, Sparkles } from "lucide-react";
import { getTranslation } from "../utils/translations";

export const AnalysisDashboard = ({ keywords, language, onAnalyse, onClose }) => {
  const t = (key) => getTranslation(language, key);

  const [symptoms, setSymptoms] = useState(() =>
    keywords.map((kw, i) => ({ id: i, name: kw, category: "major", days: 1 }))
  );
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const getByCategory = (cat) => symptoms.filter((s) => s.category === cat);

  const handleDragStart = (e, id) => {
    setDragging(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (e, category) => {
    e.preventDefault();
    if (dragging !== null) {
      setSymptoms((prev) => prev.map((s) => s.id === dragging ? { ...s, category } : s));
      setDragging(null);
    }
    setDragOver(null);
  };

  const handleDragOver = (e, category) => {
    e.preventDefault();
    setDragOver(category);
  };

  const handleDragLeave = () => setDragOver(null);

  const updateDays = (id, delta) => {
    setSymptoms((prev) =>
      prev.map((s) => s.id === id ? { ...s, days: Math.max(1, Math.min(365, s.days + delta)) } : s)
    );
  };

  const setDaysInput = (id, val) => {
    const num = parseInt(val) || 1;
    setSymptoms((prev) => prev.map((s) => s.id === id ? { ...s, days: Math.max(1, Math.min(365, num)) } : s));
  };

  const handleAnalyse = () => {
    const result = symptoms.filter((s) => s.category !== "unassigned");
    if (result.length === 0) {
      alert("Please assign at least one symptom.");
      return;
    }
    onAnalyse(result.map((s) => ({ name: s.name, category: s.category, days: s.days })));
  };

  const SymptomChip = ({ sym }) => (
    <motion.div
      layout
      draggable
      onDragStart={(e) => handleDragStart(e, sym.id)}
      onDragEnd={() => setDragging(null)}
      className={`symptom-chip flex items-start gap-2 p-3 rounded-xl border bg-white shadow-sm mb-2 ${dragging === sym.id ? "opacity-50" : ""}`}
      whileHover={{ scale: 1.01 }}
      data-testid={`symptom-chip-${sym.id}`}
    >
      <GripVertical size={14} className="text-slate-300 flex-shrink-0 mt-1" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-700 capitalize truncate">{sym.name}</p>
        <div className="flex items-center gap-1.5 mt-2">
          <button
            onClick={() => updateDays(sym.id, -1)}
            className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
            data-testid={`days-minus-${sym.id}`}
          >
            <Minus size={10} />
          </button>
          <input
            type="number"
            min="1"
            max="365"
            value={sym.days}
            onChange={(e) => setDaysInput(sym.id, e.target.value)}
            className="w-10 text-center text-xs font-bold text-slate-700 border border-slate-200 rounded-md py-0.5 bg-slate-50"
            data-testid={`days-input-${sym.id}`}
          />
          <button
            onClick={() => updateDays(sym.id, 1)}
            className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
            data-testid={`days-plus-${sym.id}`}
          >
            <Plus size={10} />
          </button>
          <span className="text-xs text-slate-400 ml-1">{t("days_facing")}</span>
        </div>
      </div>
    </motion.div>
  );

  const DropZone = ({ category, label, colorClass, emptyBg }) => (
    <div
      onDrop={(e) => handleDrop(e, category)}
      onDragOver={(e) => handleDragOver(e, category)}
      onDragLeave={handleDragLeave}
      className={`flex-1 rounded-2xl border-2 border-dashed p-3 transition-all min-h-[120px] ${
        dragOver === category ? "border-blue-400 bg-blue-50" : `border-slate-200 ${emptyBg}`
      }`}
      data-testid={`drop-zone-${category}`}
    >
      <div className={`text-xs font-bold mb-2 px-1 ${colorClass}`}>{label}</div>
      <AnimatePresence>
        {getByCategory(category).map((sym) => (
          <SymptomChip key={sym.id} sym={sym} />
        ))}
      </AnimatePresence>
      {getByCategory(category).length === 0 && (
        <div className="flex items-center justify-center h-16">
          <p className="text-xs text-slate-400 text-center">{t("drag_here")}</p>
        </div>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 bg-black/50 flex items-end md:items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        data-testid="analysis-dashboard"
      >
        <motion.div
          className="bg-white w-full md:max-w-2xl rounded-t-3xl md:rounded-2xl flex flex-col"
          style={{ maxHeight: "92vh" }}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 35 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-slate-100 flex-shrink-0">
            <div>
              <h2 className="font-bold text-slate-800 text-lg" style={{ fontFamily: "Manrope" }}>
                Symptom Categorizer
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t("drag_tip")}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-100 transition-colors"
              data-testid="close-dashboard"
            >
              <X size={20} className="text-slate-500" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* Unassigned */}
            <div
              onDrop={(e) => handleDrop(e, "unassigned")}
              onDragOver={(e) => handleDragOver(e, "unassigned")}
              onDragLeave={handleDragLeave}
              className={`rounded-2xl border-2 border-dashed p-3 mb-4 transition-all ${
                dragOver === "unassigned" ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-slate-50"
              }`}
              data-testid="drop-zone-unassigned"
            >
              <div className="text-xs font-bold mb-2 px-1 text-slate-500">{t("all_symptoms")}</div>
              <div className="flex flex-wrap gap-2">
                {getByCategory("unassigned").map((sym) => (
                  <SymptomChip key={sym.id} sym={sym} />
                ))}
                {getByCategory("unassigned").length === 0 && (
                  <p className="text-xs text-slate-400 py-3 px-1">All categorized</p>
                )}
              </div>
            </div>

            {/* Major / Minor columns */}
            <div className="flex gap-3">
              <DropZone
                category="major"
                label={`${t("major_symptoms")} (${getByCategory("major").length})`}
                colorClass="text-red-600"
                emptyBg="bg-red-50/30"
              />
              <DropZone
                category="minor"
                label={`${t("minor_symptoms")} (${getByCategory("minor").length})`}
                colorClass="text-blue-600"
                emptyBg="bg-blue-50/30"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-100 flex-shrink-0">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleAnalyse}
              className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-colors shadow-lg shadow-blue-200"
              data-testid="analyse-button"
            >
              <Sparkles size={18} />
              {t("analyse_btn")}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AnalysisDashboard;
