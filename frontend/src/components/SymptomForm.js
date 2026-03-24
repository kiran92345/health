import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { X, Plus, Minus, PlusCircle } from "lucide-react";
import { getTranslation } from "../utils/translations";

const TagInput = ({ tags, onAdd, onRemove, placeholder, accent }) => {
  const [input, setInput] = useState("");
  const ref = useRef();

  const add = () => {
    const v = input.trim();
    if (v && !tags.map(t => t.toLowerCase()).includes(v.toLowerCase())) {
      onAdd(v);
    }
    setInput("");
  };

  return (
    <div
      onClick={() => ref.current?.focus()}
      className="flex flex-wrap gap-2 p-3 bg-white rounded-[18px] border-2 cursor-text min-h-[52px] transition-colors"
      style={{ borderColor: "rgba(124,111,247,0.2)" }}
    >
      {tags.map((tag, i) => (
        <motion.span
          key={i}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
          style={{ background: accent + "20", color: accent }}
        >
          {tag}
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(i); }}
            className="hover:opacity-70 transition-opacity"
          >
            <X size={10} />
          </button>
        </motion.span>
      ))}
      <input
        ref={ref}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); }
          if (e.key === "Backspace" && !input && tags.length > 0) onRemove(tags.length - 1);
        }}
        onBlur={add}
        placeholder={tags.length === 0 ? placeholder : "+ add more"}
        className="flex-1 min-w-[100px] text-sm text-slate-700 bg-transparent outline-none placeholder-slate-300"
      />
    </div>
  );
};

export const SymptomForm = ({
  majorSymptoms, setMajorSymptoms,
  minorSymptoms, setMinorSymptoms,
  description, setDescription,
  duration, setDuration,
  onAddMore, language
}) => {
  const t = (k) => getTranslation(language, k);

  return (
    <div className="space-y-4">
      {/* Major Symptoms */}
      <div>
        <label className="flex items-center gap-2 text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">
          <span className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center text-red-500 text-[10px] font-black">M</span>
          Major Symptoms *
        </label>
        <TagInput
          tags={majorSymptoms}
          onAdd={(v) => setMajorSymptoms(p => [...p, v])}
          onRemove={(i) => setMajorSymptoms(p => p.filter((_, idx) => idx !== i))}
          placeholder="Type symptom + press Enter (e.g. headache)"
          accent="#FF375F"
        />
        <p className="text-[10px] text-slate-400 mt-1 ml-1">Main symptoms bothering you most</p>
      </div>

      {/* Minor Symptoms */}
      <div>
        <label className="flex items-center gap-2 text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">
          <span className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-500 text-[10px] font-black">m</span>
          Minor Symptoms
        </label>
        <TagInput
          tags={minorSymptoms}
          onAdd={(v) => setMinorSymptoms(p => [...p, v])}
          onRemove={(i) => setMinorSymptoms(p => p.filter((_, idx) => idx !== i))}
          placeholder="Type symptom + press Enter (e.g. fatigue)"
          accent="#7C6FF7"
        />
        <p className="text-[10px] text-slate-400 mt-1 ml-1">Mild or secondary symptoms</p>
      </div>

      {/* Description */}
      <div>
        <label className="flex items-center gap-2 text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe how you feel in detail (optional)..."
          className="w-full p-3 bg-white rounded-[18px] border-2 text-sm text-slate-700 placeholder-slate-300 outline-none resize-none min-h-[80px] transition-colors"
          style={{ borderColor: "rgba(124,111,247,0.2)" }}
          data-testid="description-input"
        />
      </div>

      {/* Duration */}
      <div className="flex items-center gap-4">
        <label className="text-xs font-extrabold text-slate-500 uppercase tracking-widest whitespace-nowrap">
          Duration
        </label>
        <div className="flex items-center gap-3 bg-white rounded-[18px] px-4 py-3 border-2" style={{ borderColor: "rgba(124,111,247,0.2)" }}>
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => setDuration(d => Math.max(1, d - 1))}
            className="w-7 h-7 rounded-full bg-[#F3EDF8] flex items-center justify-center"
            data-testid="duration-minus"
          >
            <Minus size={12} className="text-[#7C6FF7]" />
          </motion.button>
          <input
            type="number"
            min="1" max="365"
            value={duration}
            onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-12 text-center font-extrabold text-[#1C1C1E] text-base bg-transparent outline-none"
            style={{ fontFamily: "IBM Plex Mono" }}
            data-testid="duration-input"
          />
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => setDuration(d => d + 1)}
            className="w-7 h-7 rounded-full bg-[#F3EDF8] flex items-center justify-center"
            data-testid="duration-plus"
          >
            <Plus size={12} className="text-[#7C6FF7]" />
          </motion.button>
          <span className="text-sm text-slate-500 font-medium">days</span>
        </div>
      </div>

      {/* Add More Symptoms */}
      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={onAddMore}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-[18px] border-2 border-dashed font-bold text-sm transition-colors"
        style={{ borderColor: "#7C6FF7", color: "#7C6FF7" }}
        data-testid="add-more-symptoms-btn"
      >
        <PlusCircle size={17} />
        + Add More Symptoms (AI Suggestions)
      </motion.button>
    </div>
  );
};

export default SymptomForm;
