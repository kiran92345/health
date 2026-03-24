import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, GripVertical, Sparkles } from "lucide-react";
import { getTranslation } from "../utils/translations";

export const AnalysisDashboard = ({ keywords, language, onAnalyse, onClose }) => {
  const t = (k) => getTranslation(language, k);

  const [symptoms, setSymptoms] = useState(() =>
    keywords.map((kw, i) => ({ id: i, name: kw, category: "major", days: 1 }))
  );
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const getBy = (cat) => symptoms.filter((s) => s.category === cat);

  const handleDragStart = (e, id) => {
    setDragging(id);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDrop = (e, cat) => {
    e.preventDefault();
    if (dragging !== null) {
      setSymptoms((p) => p.map((s) => s.id === dragging ? { ...s, category: cat } : s));
      setDragging(null);
    }
    setDragOver(null);
  };
  const handleDragOver = (e, cat) => { e.preventDefault(); setDragOver(cat); };
  const handleDragLeave = () => setDragOver(null);

  const updateDays = (id, d) =>
    setSymptoms((p) => p.map((s) => s.id === id ? { ...s, days: Math.max(1, Math.min(365, s.days + d)) } : s));

  const handleAnalyse = () => {
    const result = symptoms.filter((s) => s.category !== "unassigned");
    if (!result.length) { alert("Please assign at least one symptom."); return; }
    onAnalyse(result.map(({ name, category, days }) => ({ name, category, days })));
  };

  const SymptomChip = ({ sym }) => (
    <motion.div
      layout
      draggable
      onDragStart={(e) => handleDragStart(e, sym.id)}
      onDragEnd={() => setDragging(null)}
      className="symptom-chip flex items-start gap-2 p-3 rounded-[16px] bg-white border border-purple-100/60 shadow-sm mb-2"
      style={{ opacity: dragging === sym.id ? 0.5 : 1 }}
      data-testid={`symptom-chip-${sym.id}`}
    >
      <GripVertical size={13} className="text-[#C7C7CC] flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[#1C1C1E] capitalize truncate">{sym.name}</p>
        <div className="flex items-center gap-1.5 mt-2">
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => updateDays(sym.id, -1)}
            className="w-6 h-6 rounded-full bg-[#F3EDF8] flex items-center justify-center"
            data-testid={`days-minus-${sym.id}`}
          >
            <Minus size={10} className="text-[#7C6FF7]" />
          </motion.button>
          <input
            type="number"
            min="1" max="365"
            value={sym.days}
            onChange={(e) => {
              const v = parseInt(e.target.value) || 1;
              setSymptoms((p) => p.map((s) => s.id === sym.id ? { ...s, days: Math.max(1, Math.min(365, v)) } : s));
            }}
            className="w-10 text-center text-xs font-extrabold text-[#1C1C1E] border border-purple-100 rounded-lg py-0.5 bg-[#F3EDF8] outline-none"
            style={{ fontFamily: "IBM Plex Mono" }}
            data-testid={`days-input-${sym.id}`}
          />
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => updateDays(sym.id, 1)}
            className="w-6 h-6 rounded-full bg-[#F3EDF8] flex items-center justify-center"
            data-testid={`days-plus-${sym.id}`}
          >
            <Plus size={10} className="text-[#7C6FF7]" />
          </motion.button>
          <span className="text-xs text-[#8E8E93] ml-1">{t("days_facing")}</span>
        </div>
      </div>
    </motion.div>
  );

  const DropZone = ({ category, label, headerColor, emptyBg }) => (
    <div
      onDrop={(e) => handleDrop(e, category)}
      onDragOver={(e) => handleDragOver(e, category)}
      onDragLeave={handleDragLeave}
      className="flex-1 rounded-[20px] border-2 border-dashed p-3 transition-all min-h-[130px]"
      style={{
        borderColor: dragOver === category ? "#7C6FF7" : "#E5DDFF",
        background: dragOver === category ? "#F0EEFF" : emptyBg,
      }}
      data-testid={`drop-zone-${category}`}
    >
      <div className="text-xs font-extrabold mb-2.5 px-1" style={{ color: headerColor }}>{label}</div>
      <AnimatePresence>
        {getBy(category).map((sym) => <SymptomChip key={sym.id} sym={sym} />)}
      </AnimatePresence>
      {getBy(category).length === 0 && (
        <div className="flex items-center justify-center h-14">
          <p className="text-xs text-[#C7C7CC] text-center">{t("drag_here")}</p>
        </div>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
        style={{ background: "rgba(28,28,30,0.5)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        data-testid="analysis-dashboard"
      >
        <motion.div
          className="bg-[#F3EDF8] w-full md:max-w-lg rounded-t-[32px] md:rounded-[32px] flex flex-col"
          style={{ maxHeight: "92vh" }}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 35 }}
        >
          {/* Drag handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1.5 rounded-full bg-[#C7C7CC]" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 flex-shrink-0">
            <div>
              <h2 className="font-extrabold text-[#1C1C1E] text-lg" style={{ fontFamily: "Manrope" }}>
                Symptom Categorizer
              </h2>
              <p className="text-xs text-[#8E8E93] mt-0.5">{t("drag_tip")}</p>
            </div>
            <motion.button whileTap={{ scale: 0.88 }} onClick={onClose} className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-sm" data-testid="close-dashboard">
              <X size={18} className="text-[#8E8E93]" />
            </motion.button>
          </div>

          {/* Unassigned zone */}
          <div className="px-5 mb-3 flex-shrink-0">
            <div
              onDrop={(e) => handleDrop(e, "unassigned")}
              onDragOver={(e) => handleDragOver(e, "unassigned")}
              onDragLeave={handleDragLeave}
              className="rounded-[20px] border-2 border-dashed p-3 transition-all"
              style={{
                borderColor: dragOver === "unassigned" ? "#7C6FF7" : "#E5DDFF",
                background: dragOver === "unassigned" ? "#F0EEFF" : "#FFFFFF",
              }}
              data-testid="drop-zone-unassigned"
            >
              <div className="text-xs font-extrabold text-[#8E8E93] mb-2 px-1">{t("all_symptoms")}</div>
              <div className="flex flex-wrap gap-2">
                {getBy("unassigned").map((sym) => <SymptomChip key={sym.id} sym={sym} />)}
                {getBy("unassigned").length === 0 && (
                  <p className="text-xs text-[#C7C7CC] py-2 px-1">All categorized</p>
                )}
              </div>
            </div>
          </div>

          {/* Body - scrollable */}
          <div className="flex-1 overflow-y-auto px-5 pb-2">
            <div className="flex gap-3">
              <DropZone
                category="major"
                label={`${t("major_symptoms")} (${getBy("major").length})`}
                headerColor="#FF375F"
                emptyBg="rgba(255, 55, 95, 0.05)"
              />
              <DropZone
                category="minor"
                label={`${t("minor_symptoms")} (${getBy("minor").length})`}
                headerColor="#7C6FF7"
                emptyBg="rgba(124, 111, 247, 0.05)"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 pb-6 pt-3 flex-shrink-0">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleAnalyse}
              className="w-full flex items-center justify-center gap-2.5 py-4 text-white font-extrabold rounded-[22px] shadow-lg"
              style={{
                background: "linear-gradient(135deg, #7C6FF7, #5B52E0)",
                fontFamily: "Manrope",
                boxShadow: "0 8px 30px rgba(124, 111, 247, 0.4)",
              }}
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
