import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, CheckCircle, PlusCircle } from "lucide-react";
import { COMMON_SYMPTOMS, SYMPTOM_CATEGORIES } from "../utils/symptoms";

export const AddSymptomsModal = ({ selected, onAdd, onClose }) => {
  const [search, setSearch] = useState("");
  const [tempSelected, setTempSelected] = useState([...selected]);
  const [activeCategory, setActiveCategory] = useState(null);

  const filtered = useMemo(() => {
    if (activeCategory) {
      const cat = SYMPTOM_CATEGORIES.find(c => c.label === activeCategory);
      const list = cat ? cat.symptoms : COMMON_SYMPTOMS;
      return search ? list.filter(s => s.toLowerCase().includes(search.toLowerCase())) : list;
    }
    if (!search || search.length < 2) return COMMON_SYMPTOMS.slice(0, 30);
    return COMMON_SYMPTOMS.filter(s => s.toLowerCase().includes(search.toLowerCase())).slice(0, 40);
  }, [search, activeCategory]);

  const toggle = (s) =>
    setTempSelected(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s]);

  const handleConfirm = () => {
    onAdd(tempSelected);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
        style={{ background: "rgba(28,28,30,0.65)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
        data-testid="add-symptoms-modal"
      >
        <motion.div
          className="bg-[#F3EDF8] w-full md:max-w-lg rounded-t-[32px] md:rounded-[32px] flex flex-col"
          style={{ maxHeight: "88vh" }}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 35 }}
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1.5 rounded-full bg-slate-300" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 flex-shrink-0">
            <div>
              <h2 className="font-extrabold text-[#1C1C1E] text-lg" style={{ fontFamily: "Manrope" }}>
                Add More Symptoms
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {tempSelected.length} selected · tap to toggle
              </p>
            </div>
            <motion.button whileTap={{ scale: 0.88 }} onClick={onClose}
              className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-sm"
              data-testid="close-add-modal">
              <X size={17} className="text-slate-500" />
            </motion.button>
          </div>

          {/* Search */}
          <div className="px-5 mb-3 flex-shrink-0">
            <div className="flex items-center gap-2 bg-white rounded-[16px] px-4 py-3 border border-purple-100">
              <Search size={16} className="text-slate-400 flex-shrink-0" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setActiveCategory(null); }}
                placeholder="Search symptoms (e.g. chest pain, fatigue)..."
                className="flex-1 text-sm text-slate-700 bg-transparent outline-none placeholder-slate-300"
                data-testid="symptom-search-input"
                autoFocus
              />
              {search && (
                <button onClick={() => setSearch("")}>
                  <X size={13} className="text-slate-400" />
                </button>
              )}
            </div>
          </div>

          {/* Category chips */}
          <div className="px-5 mb-3 flex-shrink-0">
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setActiveCategory(null)}
                className="flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full transition-colors"
                style={!activeCategory ? { background: "#1C1C1E", color: "#fff" } : { background: "#fff", color: "#3C3C43" }}
              >
                All
              </button>
              {SYMPTOM_CATEGORIES.map((cat) => (
                <button
                  key={cat.label}
                  onClick={() => { setActiveCategory(activeCategory === cat.label ? null : cat.label); setSearch(""); }}
                  className="flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full transition-colors"
                  style={activeCategory === cat.label
                    ? { background: cat.color, color: "#fff" }
                    : { background: "#fff", color: "#3C3C43" }
                  }
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Symptom grid - scrollable */}
          <div className="flex-1 overflow-y-auto px-5 pb-2">
            <div className="flex flex-wrap gap-2">
              {filtered.map((sym) => {
                const isOn = tempSelected.includes(sym);
                return (
                  <motion.button
                    key={sym}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => toggle(sym)}
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full transition-all"
                    style={isOn
                      ? { background: "#7C6FF7", color: "#fff" }
                      : { background: "#fff", color: "#3C3C43", border: "1px solid #E5DDFF" }
                    }
                    data-testid={`symptom-option-${sym.replace(/\s+/g, '-')}`}
                  >
                    {isOn && <CheckCircle size={11} />}
                    {sym}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Selected chips */}
          {tempSelected.length > 0 && (
            <div className="px-5 py-3 flex-shrink-0 border-t border-purple-100/60">
              <p className="text-xs font-bold text-slate-500 mb-2">Selected:</p>
              <div className="flex flex-wrap gap-1.5">
                {tempSelected.map((s) => (
                  <span key={s} className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{ background: "#7C6FF7", color: "#fff" }}>
                    {s}
                    <button onClick={() => toggle(s)}><X size={9} /></button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="px-5 pb-6 pt-3 flex-shrink-0">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleConfirm}
              className="w-full flex items-center justify-center gap-2 py-4 text-white font-extrabold rounded-[22px]"
              style={{ background: "linear-gradient(135deg, #7C6FF7, #5B52E0)", fontFamily: "Manrope",
                boxShadow: "0 8px 28px rgba(124,111,247,0.38)" }}
              data-testid="confirm-add-symptoms"
            >
              <PlusCircle size={18} />
              Add {tempSelected.length} Symptom{tempSelected.length !== 1 ? "s" : ""}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AddSymptomsModal;
