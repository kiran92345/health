import React from "react";
import { NavLink } from "react-router-dom";
import { Home, LayoutGrid, BarChart2, User, Activity } from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/history", icon: BarChart2, label: "History" },
  { path: "/profile", icon: User, label: "Profile" },
];

export const Navigation = () => {
  return (
    <>
      {/* Desktop Top Nav */}
      <nav className="hidden md:flex items-center justify-between px-8 py-4 bg-white/80 backdrop-blur-xl border-b border-purple-100/50 sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#7C6FF7] to-[#5B52E0] flex items-center justify-center shadow-lg shadow-purple-200">
            <Activity size={18} className="text-white" />
          </div>
          <span className="font-extrabold text-[#1C1C1E] text-base" style={{ fontFamily: 'Manrope' }}>
            AI Health Assistant
          </span>
        </div>
        <div className="flex items-center gap-1">
          {navItems.map(({ path, icon: Icon, label }) => (
            <NavLink key={path} to={path}>
              {({ isActive }) => (
                <motion.div
                  whileTap={{ scale: 0.93 }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                    isActive ? "bg-[#1C1C1E] text-white" : "text-slate-500 hover:bg-purple-50 hover:text-[#7C6FF7]"
                  }`}
                  data-testid={`nav-${label.toLowerCase()}`}
                >
                  <Icon size={15} />
                  {label}
                </motion.div>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Mobile Floating Pill Nav */}
      <nav className="pill-nav md:hidden" data-testid="mobile-pill-nav">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path}>
            {({ isActive }) => (
              <motion.div
                whileTap={{ scale: 0.82 }}
                className={`pill-nav-item ${isActive ? "active" : ""}`}
                data-testid={`mobile-nav-${label.toLowerCase()}`}
              >
                <Icon size={22} className={isActive ? "text-[#1C1C1E]" : "text-white/70"} />
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
};

export default Navigation;
