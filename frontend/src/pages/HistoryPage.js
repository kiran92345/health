import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Trash2, ChevronDown, ChevronUp, BarChart2, AlertCircle } from "lucide-react";
import axios from "axios";
import { getDeviceId } from "../utils/translations";

const API = process.env.REACT_APP_BACKEND_URL;

const levelColors = {
  green: { bg: "#C2FFD2", text: "#0A5C23", dot: "#34C759" },
  orange: { bg: "#FFE8B0", text: "#7A3F00", dot: "#FF9F0A" },
  red: { bg: "#FFD0D0", text: "#7A0000", dot: "#FF375F" },
};

const HistoryItem = ({ item, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const topDisease = item.predicted_diseases?.[0];
  const level = topDisease?.indication_level || "green";
  const colors = levelColors[level] || levelColors.green;
  const dateStr = new Date(item.created_at).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-[24px] overflow-hidden shadow-sm"
      data-testid={`history-item-${item.id}`}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: colors.dot }} />
              <span className="text-xs text-[#8E8E93] font-medium">{dateStr}</span>
            </div>
            <p className="text-sm font-bold text-[#1C1C1E] leading-snug truncate" data-testid={`history-symptoms-${item.id}`}>
              {item.symptoms_text}
            </p>
            {topDisease && (
              <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{ background: colors.bg, color: colors.text }}
                >
                  {topDisease.name}
                </span>
                <span className="text-xs text-[#8E8E93]">{topDisease.confidence_score}% confidence</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0 mt-1">
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={() => setExpanded((p) => !p)}
              className="w-9 h-9 rounded-full bg-[#F3EDF8] flex items-center justify-center text-[#7C6FF7]"
              data-testid={`expand-history-${item.id}`}
            >
              {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={() => onDelete(item.id)}
              className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center text-red-400"
              data-testid={`delete-history-${item.id}`}
            >
              <Trash2 size={14} />
            </motion.button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 border-t border-[#F3EDF8] space-y-3">
              {item.keywords?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.keywords.map((kw, i) => (
                    <span key={i} className="text-xs bg-purple-50 text-[#7C6FF7] px-2.5 py-0.5 rounded-full font-medium">{kw}</span>
                  ))}
                </div>
              )}
              {item.predicted_diseases?.map((d, i) => {
                const lc = levelColors[d.indication_level] || levelColors.green;
                return (
                  <div key={i} className="rounded-[16px] p-3" style={{ background: lc.bg + "80" }}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: lc.dot }} />
                      <p className="text-sm font-extrabold" style={{ color: lc.text, fontFamily: "Manrope" }}>{d.name}</p>
                      <span className="text-xs font-mono ml-auto" style={{ color: lc.text + "99" }}>{d.confidence_score}%</span>
                    </div>
                    {d.description && (
                      <p className="text-xs leading-relaxed" style={{ color: lc.text }}>{d.description?.substring(0, 130)}…</p>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const HistoryPage = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const resp = await axios.get(`${API}/api/history/${getDeviceId()}`);
        setHistory(resp.data);
      } catch {
        setError("Could not load history.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      await axios.delete(`${API}/api/history/${getDeviceId()}/${id}`);
      setHistory((p) => p.filter((h) => h.id !== id));
    } catch { alert("Delete failed."); }
  };

  const handleClear = async () => {
    if (!window.confirm("Clear all history?")) return;
    try {
      await axios.delete(`${API}/api/history/${getDeviceId()}`);
      setHistory([]);
    } catch { alert("Clear failed."); }
  };

  return (
    <div className="min-h-screen bg-[#F3EDF8] pb-28 md:pb-12">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4 md:max-w-lg md:mx-auto">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate("/")}
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm"
          data-testid="back-btn"
        >
          <ChevronLeft size={20} className="text-[#1C1C1E]" />
        </motion.button>
        <h1 className="font-extrabold text-[#1C1C1E] text-lg" style={{ fontFamily: "Manrope" }}>
          Analysis History
        </h1>
        {history.length > 0 ? (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleClear}
            className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center"
            data-testid="clear-all-btn"
          >
            <Trash2 size={15} className="text-red-400" />
          </motion.button>
        ) : <div className="w-10" />}
      </div>

      <div className="px-5 md:max-w-lg md:mx-auto space-y-3">
        {loading && [1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-[24px] shimmer" />
        ))}

        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-50 rounded-2xl text-red-500 text-sm">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {!loading && !error && history.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 gap-4"
            data-testid="history-empty"
          >
            <div className="w-20 h-20 rounded-[28px] flex items-center justify-center shadow-sm" style={{ background: "linear-gradient(135deg, #7C6FF7, #5B52E0)" }}>
              <BarChart2 size={36} className="text-white" />
            </div>
            <div className="text-center">
              <p className="font-extrabold text-[#1C1C1E] text-base" style={{ fontFamily: "Manrope" }}>No History Yet</p>
              <p className="text-[#8E8E93] text-sm mt-1">Start analysing symptoms on the Home page</p>
            </div>
          </motion.div>
        )}

        {history.map((item) => (
          <HistoryItem key={item.id} item={item} onDelete={handleDelete} />
        ))}

        {!loading && history.length > 0 && (
          <p className="text-center text-xs text-[#8E8E93] py-2">{history.length} record{history.length !== 1 ? "s" : ""}</p>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
