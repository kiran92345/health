import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft, Settings, Save, CheckCircle, User, Heart,
  Ruler, Weight, Droplets, Phone, AlertCircle, ChevronRight,
  Clock, Activity, Shield
} from "lucide-react";

const formFields = [
  { key: "name", label: "Full Name", icon: User, placeholder: "Your full name", type: "text" },
  { key: "age", label: "Age", icon: Heart, placeholder: "e.g. 28", type: "number" },
  { key: "gender", label: "Gender", icon: User, type: "select", options: ["Select", "Male", "Female", "Other", "Prefer not to say"] },
  { key: "bloodType", label: "Blood Type", icon: Droplets, type: "select", options: ["Select", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"] },
  { key: "height", label: "Height (cm)", icon: Ruler, placeholder: "e.g. 165", type: "number" },
  { key: "weight", label: "Weight (kg)", icon: Weight, placeholder: "e.g. 65", type: "number" },
  { key: "allergies", label: "Known Allergies", icon: AlertCircle, placeholder: "e.g. Penicillin, Pollen", type: "text" },
  { key: "chronicConditions", label: "Chronic Conditions", icon: Shield, placeholder: "e.g. Diabetes, Hypertension", type: "text" },
  { key: "emergencyContactName", label: "Emergency Contact", icon: Phone, placeholder: "Contact name", type: "text" },
  { key: "emergencyContactPhone", label: "Emergency Phone", icon: Phone, placeholder: "+91 XXXXX XXXXX", type: "tel" },
];

const menuItems = [
  { icon: Activity, label: "Health History", sub: "View past analyses", color: "#7C6FF7" },
  { icon: AlertCircle, label: "Allergies & Conditions", sub: "Manage your health alerts", color: "#FF375F" },
  { icon: Phone, label: "Emergency Contact", sub: "Quick access number", color: "#FF9F0A" },
  { icon: Clock, label: "Last Analysis", sub: "Check recent results", color: "#34C759" },
];

const ProfilePage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => {
    try {
      const s = localStorage.getItem("health_profile");
      return s ? JSON.parse(s) : {};
    } catch { return {}; }
  });
  const [editMode, setEditMode] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = (key, value) => setProfile((p) => ({ ...p, [key]: value }));

  const handleSave = () => {
    localStorage.setItem("health_profile", JSON.stringify(profile));
    setSaved(true);
    setEditMode(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const bmi = profile.height && profile.weight
    ? (parseFloat(profile.weight) / Math.pow(parseFloat(profile.height) / 100, 2)).toFixed(1)
    : null;

  const getBMIInfo = (v) => {
    if (!v) return null;
    const n = parseFloat(v);
    if (n < 18.5) return { label: "Underweight", color: "#32ADE6" };
    if (n < 25) return { label: "Normal", color: "#34C759" };
    if (n < 30) return { label: "Overweight", color: "#FF9F0A" };
    return { label: "Obese", color: "#FF375F" };
  };
  const bmiInfo = getBMIInfo(bmi);

  return (
    <div className="min-h-screen bg-[#F3EDF8] pb-28 md:pb-12">
      {/* === HEADER === */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4 md:max-w-lg md:mx-auto">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate("/")}
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm"
          data-testid="back-btn"
        >
          <ChevronLeft size={20} className="text-[#1C1C1E]" />
        </motion.button>
        <h1 className="font-extrabold text-[#1C1C1E] text-lg" style={{ fontFamily: "Manrope" }}>Profile</h1>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setEditMode((e) => !e)}
          className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition-colors ${editMode ? "bg-[#7C6FF7]" : "bg-white"}`}
          data-testid="settings-btn"
        >
          <Settings size={18} className={editMode ? "text-white" : "text-[#1C1C1E]"} />
        </motion.button>
      </div>

      <div className="px-5 md:max-w-lg md:mx-auto space-y-4">
        {/* === PROFILE HEADER === */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[24px] p-5 flex items-center gap-4 shadow-sm"
        >
          <div className="w-16 h-16 rounded-[20px] bg-gradient-to-br from-[#7C6FF7] to-[#5B52E0] flex items-center justify-center shadow-lg shadow-purple-200/60 flex-shrink-0">
            <span className="text-2xl font-black text-white">
              {profile.name ? profile.name.charAt(0).toUpperCase() : "?"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-extrabold text-[#1C1C1E] text-lg truncate" style={{ fontFamily: "Manrope" }}>
              {profile.name || "Your Name"}
            </h2>
            <p className="text-sm text-[#8E8E93] mt-0.5">
              {profile.age ? `${profile.age} yrs` : "Age not set"}{profile.gender && profile.gender !== "Select" ? ` · ${profile.gender}` : ""}
            </p>
            <p className="text-xs text-[#C7C7CC] mt-0.5">
              {profile.bloodType && profile.bloodType !== "Select" ? `Blood: ${profile.bloodType}` : "Complete your profile →"}
            </p>
          </div>
        </motion.div>

        {/* === STAT TILES === */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="flex gap-3"
          data-testid="stat-tiles"
        >
          {/* BMI */}
          <div className="stat-tile shadow-sm" style={{ background: "#C2FFD2" }}>
            <p className="text-xs font-bold text-[#0A5C23]/70 uppercase tracking-wide">BMI</p>
            <p className="font-black text-[#0A5C23] text-xl leading-none" style={{ fontFamily: "IBM Plex Mono" }}>
              {bmi || "—"}
            </p>
            {bmiInfo && <p className="text-xs font-semibold text-[#0A5C23]/60">{bmiInfo.label}</p>}
          </div>
          {/* Blood Type */}
          <div className="stat-tile shadow-sm" style={{ background: "#B8F0F0" }}>
            <p className="text-xs font-bold text-[#005555]/70 uppercase tracking-wide">Blood</p>
            <p className="font-black text-[#005555] text-xl leading-none" style={{ fontFamily: "IBM Plex Mono" }}>
              {profile.bloodType && profile.bloodType !== "Select" ? profile.bloodType : "—"}
            </p>
            <p className="text-xs font-semibold text-[#005555]/60">Type</p>
          </div>
          {/* Age / Weight */}
          <div className="stat-tile shadow-sm" style={{ background: "#FFE8B0" }}>
            <p className="text-xs font-bold text-[#7A3F00]/70 uppercase tracking-wide">Weight</p>
            <p className="font-black text-[#7A3F00] text-xl leading-none" style={{ fontFamily: "IBM Plex Mono" }}>
              {profile.weight ? `${profile.weight}` : "—"}
            </p>
            <p className="text-xs font-semibold text-[#7A3F00]/60">kg</p>
          </div>
        </motion.div>

        {/* === EDIT FORM (toggled) === */}
        <AnimatePresence>
          {editMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden space-y-3"
            >
              {formFields.map(({ key, label, icon: Icon, placeholder, type, options }, i) => (
                <div key={key} className="bg-white rounded-[20px] px-4 py-3 shadow-sm">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-[#8E8E93] uppercase tracking-wide mb-1.5">
                    <Icon size={11} className="text-[#7C6FF7]" />
                    {label}
                  </label>
                  {type === "select" ? (
                    <select
                      value={profile[key] || "Select"}
                      onChange={(e) => handleChange(key, e.target.value)}
                      className="w-full text-sm text-[#1C1C1E] bg-[#F3EDF8] rounded-xl px-3 py-2 outline-none border border-purple-100"
                      data-testid={`profile-${key}`}
                    >
                      {options.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={type}
                      value={profile[key] || ""}
                      onChange={(e) => handleChange(key, e.target.value)}
                      placeholder={placeholder}
                      className="w-full text-sm text-[#1C1C1E] bg-[#F3EDF8] rounded-xl px-3 py-2 outline-none border border-purple-100 placeholder-[#C7C7CC]"
                      data-testid={`profile-${key}`}
                    />
                  )}
                </div>
              ))}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleSave}
                className="w-full flex items-center justify-center gap-2 py-4 text-white font-extrabold rounded-[22px] shadow-lg"
                style={{ background: "linear-gradient(135deg, #7C6FF7, #5B52E0)", fontFamily: "Manrope" }}
                data-testid="save-profile-btn"
              >
                <Save size={17} />
                Save Profile
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* === MENU ITEMS === */}
        {!editMode && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="space-y-2"
          >
            {menuItems.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={i}
                  whileTap={{ scale: 0.98 }}
                  className="menu-row shadow-sm"
                  onClick={() => item.label.includes("History") && navigate("/history")}
                  data-testid={`menu-item-${i}`}
                >
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: item.color + "22" }}>
                    <Icon size={18} style={{ color: item.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#1C1C1E] text-sm">{item.label}</p>
                    <p className="text-xs text-[#8E8E93] mt-0.5">{item.sub}</p>
                  </div>
                  <ChevronRight size={16} className="text-[#C7C7CC]" />
                </motion.div>
              );
            })}

            {/* Edit prompt */}
            <div className="p-4 bg-purple-50 rounded-[20px] border border-purple-100">
              <p className="text-xs text-[#7C6FF7] leading-relaxed">
                Tap the <strong>settings icon</strong> above to edit your health profile. Complete info helps AI give better results.
              </p>
            </div>
          </motion.div>
        )}

        {/* Success toast */}
        <AnimatePresence>
          {saved && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 p-4 bg-green-50 border border-green-100 rounded-2xl text-green-700 text-sm font-semibold"
              data-testid="profile-saved-toast"
            >
              <CheckCircle size={15} />
              Profile saved successfully!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Disclaimer */}
        <div className="p-4 bg-white rounded-[20px] shadow-sm">
          <p className="text-xs text-[#8E8E93] leading-relaxed">
            <strong className="text-[#1C1C1E]">Disclaimer:</strong> This app provides AI-based health insights for informational purposes only. Always consult a qualified healthcare professional for diagnosis and treatment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
