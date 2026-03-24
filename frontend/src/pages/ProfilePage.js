import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Save, CheckCircle, Heart, Ruler, Weight, Droplets, Phone, AlertCircle } from "lucide-react";

const fields = [
  { key: "name", label: "Full Name", icon: User, placeholder: "Enter your full name", type: "text" },
  { key: "age", label: "Age", icon: Heart, placeholder: "e.g. 28", type: "number" },
  {
    key: "gender", label: "Gender", icon: User, type: "select",
    options: ["Select", "Male", "Female", "Other", "Prefer not to say"]
  },
  {
    key: "bloodType", label: "Blood Type", icon: Droplets, type: "select",
    options: ["Select", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"]
  },
  { key: "height", label: "Height (cm)", icon: Ruler, placeholder: "e.g. 165", type: "number" },
  { key: "weight", label: "Weight (kg)", icon: Weight, placeholder: "e.g. 65", type: "number" },
  { key: "allergies", label: "Known Allergies", icon: AlertCircle, placeholder: "e.g. Penicillin, Peanuts", type: "text" },
  { key: "chronicConditions", label: "Chronic Conditions", icon: Heart, placeholder: "e.g. Diabetes, Hypertension", type: "text" },
  { key: "emergencyContactName", label: "Emergency Contact Name", icon: User, placeholder: "Contact name", type: "text" },
  { key: "emergencyContactPhone", label: "Emergency Contact Phone", icon: Phone, placeholder: "+91 XXXXX XXXXX", type: "tel" },
];

const ProfilePage = () => {
  const [profile, setProfile] = useState(() => {
    try {
      const stored = localStorage.getItem("health_profile");
      return stored ? JSON.parse(stored) : {};
    } catch { return {}; }
  });
  const [saved, setSaved] = useState(false);

  const handleChange = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    localStorage.setItem("health_profile", JSON.stringify(profile));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const bmi = profile.height && profile.weight
    ? (parseFloat(profile.weight) / Math.pow(parseFloat(profile.height) / 100, 2)).toFixed(1)
    : null;

  const getBMILabel = (bmi) => {
    if (!bmi) return null;
    const v = parseFloat(bmi);
    if (v < 18.5) return { label: "Underweight", color: "text-blue-600 bg-blue-50" };
    if (v < 25) return { label: "Normal", color: "text-green-600 bg-green-50" };
    if (v < 30) return { label: "Overweight", color: "text-orange-600 bg-orange-50" };
    return { label: "Obese", color: "text-red-600 bg-red-50" };
  };

  const bmiData = getBMILabel(bmi);

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-8">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-5 py-5 md:hidden">
        <div className="flex items-center gap-2">
          <User size={20} className="text-blue-600" />
          <h1 className="text-xl font-bold text-slate-800" style={{ fontFamily: "Manrope" }}>
            My Profile
          </h1>
        </div>
        <p className="text-xs text-slate-400 mt-1">Your health profile helps AI give better results</p>
      </div>

      <div className="px-5 md:max-w-2xl md:mx-auto space-y-5 pt-5">
        {/* Desktop header */}
        <div className="hidden md:block">
          <div className="flex items-center gap-2 mb-1">
            <User size={20} className="text-blue-600" />
            <h1 className="text-xl font-bold text-slate-800" style={{ fontFamily: "Manrope" }}>My Profile</h1>
          </div>
          <p className="text-xs text-slate-400">Your health profile helps AI give better results</p>
        </div>

        {/* Avatar + name */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-200">
            <span className="text-2xl font-bold text-white">
              {profile.name ? profile.name.charAt(0).toUpperCase() : "?"}
            </span>
          </div>
          <div>
            <p className="font-bold text-slate-800 text-lg" style={{ fontFamily: "Manrope" }}>
              {profile.name || "Your Name"}
            </p>
            <p className="text-sm text-slate-500">{profile.age ? `${profile.age} years` : "Age not set"} {profile.gender && profile.gender !== "Select" ? `• ${profile.gender}` : ""}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              {profile.bloodType && profile.bloodType !== "Select" ? `Blood: ${profile.bloodType}` : ""}
            </p>
          </div>
        </motion.div>

        {/* BMI Card */}
        {bmi && bmiData && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm"
            data-testid="bmi-card"
          >
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">BMI Calculator</p>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-slate-800 font-mono">{bmi}</span>
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${bmiData.color}`}>{bmiData.label}</span>
            </div>
          </motion.div>
        )}

        {/* Form fields */}
        <div className="space-y-3">
          {fields.map(({ key, label, icon: Icon, placeholder, type, options }, i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4"
            >
              <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                <Icon size={12} className="text-blue-500" />
                {label}
              </label>
              {type === "select" ? (
                <select
                  value={profile[key] || "Select"}
                  onChange={(e) => handleChange(key, e.target.value)}
                  className="w-full text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-blue-400 transition-colors"
                  data-testid={`profile-${key}`}
                >
                  {options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={type}
                  value={profile[key] || ""}
                  onChange={(e) => handleChange(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-blue-400 transition-colors placeholder-slate-300"
                  data-testid={`profile-${key}`}
                />
              )}
            </motion.div>
          ))}
        </div>

        {/* Save button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-200 transition-colors"
          data-testid="save-profile-btn"
        >
          <Save size={18} />
          Save Profile
        </motion.button>

        {/* Success toast */}
        <AnimatePresence>
          {saved && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-2 p-4 bg-green-50 border border-green-100 rounded-xl text-green-700 text-sm font-medium"
              data-testid="profile-saved-toast"
            >
              <CheckCircle size={16} />
              Profile saved successfully!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Health disclaimer */}
        <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
          <p className="text-xs text-amber-700 leading-relaxed">
            <strong>Disclaimer:</strong> This app provides AI-based health insights for informational purposes only. Always consult a qualified healthcare professional for medical diagnosis and treatment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
