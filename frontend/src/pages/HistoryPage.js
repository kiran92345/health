import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Trash2, ChevronDown, ChevronUp, Activity, AlertCircle } from "lucide-react";
import axios from "axios";
import { getDeviceId } from "../utils/translations";

const API = process.env.REACT_APP_BACKEND_URL;

const indicationColors = {
  green: { bg: "badge-green", dot: "bg-green-500" },
  orange: { bg: "badge-orange", dot: "bg-orange-500" },
  red: { bg: "badge-red", dot: "bg-red-500" },
};

const HistoryItem = ({ item, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const topDisease = item.predicted_diseases?.[0];
  const level = topDisease?.indication_level || "green";
  const colors = indicationColors[level] || indicationColors.green;
  const dateStr = new Date(item.created_at).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden health-card"
      data-testid={`history-item-${item.id}`}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <div className={`w-2 h-2 rounded-full ${colors.dot} flex-shrink-0`} />
              <span className="text-xs text-slate-400 font-medium">{dateStr}</span>
            </div>
            <p className="text-sm font-semibold text-slate-700 leading-snug truncate" data-testid={`history-symptoms-${item.id}`}>
              {item.symptoms_text}
            </p>
            {topDisease && (
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${colors.bg}`}>
                  {topDisease.name}
                </span>
                <span className="text-xs text-slate-400">{topDisease.confidence_score}% confidence</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => setExpanded((p) => !p)}
              className="p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-400"
              data-testid={`expand-history-${item.id}`}
            >
              {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            <button
              onClick={() => onDelete(item.id)}
              className="p-2 rounded-xl hover:bg-red-50 hover:text-red-500 transition-colors text-slate-400"
              data-testid={`delete-history-${item.id}`}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-slate-50 pt-3 space-y-3">
              {/* Keywords */}
              {item.keywords?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.keywords.map((kw, i) => (
                    <span key={i} className="text-xs bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full">
                      {kw}
                    </span>
                  ))}
                </div>
              )}

              {/* Diseases */}
              {item.predicted_diseases?.map((d, i) => (
                <div key={i} className="bg-slate-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${(indicationColors[d.indication_level] || indicationColors.green).dot}`} />
                    <p className="text-sm font-bold text-slate-700">{d.name}</p>
                    <span className="text-xs font-mono text-slate-400 ml-auto">{d.confidence_score}%</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{d.description?.substring(0, 120)}...</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      const deviceId = getDeviceId();
      const resp = await axios.get(`${API}/api/history/${deviceId}`);
      setHistory(resp.data);
    } catch {
      setError("Could not load history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleDelete = async (itemId) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      const deviceId = getDeviceId();
      await axios.delete(`${API}/api/history/${deviceId}/${itemId}`);
      setHistory((prev) => prev.filter((h) => h.id !== itemId));
    } catch {
      alert("Could not delete.");
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm("Clear all history?")) return;
    try {
      const deviceId = getDeviceId();
      await axios.delete(`${API}/api/history/${deviceId}`);
      setHistory([]);
    } catch {
      alert("Could not clear history.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-8">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-5 py-5 md:hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={20} className="text-blue-600" />
            <h1 className="text-xl font-bold text-slate-800" style={{ fontFamily: "Manrope" }}>
              Analysis History
            </h1>
          </div>
          {history.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-xs text-red-500 font-medium hover:text-red-700"
              data-testid="clear-all-btn"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className="px-5 md:max-w-2xl md:mx-auto space-y-4 pt-5">
        {/* Desktop header */}
        <div className="hidden md:flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Clock size={20} className="text-blue-600" />
            <h1 className="text-xl font-bold text-slate-800" style={{ fontFamily: "Manrope" }}>Analysis History</h1>
          </div>
          {history.length > 0 && (
            <button onClick={handleClearAll} className="text-xs text-red-500 font-medium hover:text-red-700" data-testid="clear-all-desktop">
              Clear All
            </button>
          )}
        </div>

        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-white rounded-2xl border border-slate-100 shimmer" />
            ))}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
            <AlertCircle size={16} />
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
            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
              <Activity size={28} className="text-blue-300" />
            </div>
            <p className="text-slate-500 text-sm">No analysis history yet</p>
            <p className="text-slate-400 text-xs">Start by analysing your symptoms on the Home page</p>
          </motion.div>
        )}

        <div className="space-y-3">
          {history.map((item) => (
            <HistoryItem key={item.id} item={item} onDelete={handleDelete} />
          ))}
        </div>

        {!loading && history.length > 0 && (
          <p className="text-center text-xs text-slate-400 py-2">{history.length} record(s)</p>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
