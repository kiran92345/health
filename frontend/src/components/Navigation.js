import React from "react";
import { NavLink } from "react-router-dom";
import { Home, Clock, User, Activity } from "lucide-react";
import { motion } from "framer-motion";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/history", icon: Clock, label: "History" },
  { path: "/profile", icon: User, label: "Profile" },
];

export const Navigation = () => {
  return (
    <>
      {/* Desktop Top Nav */}
      <nav className="top-nav hidden md:flex items-center justify-between px-8 py-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <Activity size={16} className="text-white" />
          </div>
          <span className="font-bold text-slate-800" style={{ fontFamily: 'Manrope' }}>
            AI Health Assistant
          </span>
        </div>
        <div className="flex items-center gap-1">
          {navItems.map(({ path, icon: Icon, label }) => (
            <NavLink key={path} to={path}>
              {({ isActive }) => (
                <motion.div
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                  data-testid={`nav-${label.toLowerCase()}`}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </motion.div>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav flex md:hidden items-center justify-around py-2 px-4">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path}>
            {({ isActive }) => (
              <motion.div
                whileTap={{ scale: 0.85 }}
                className="flex flex-col items-center gap-1 px-4 py-1"
                data-testid={`mobile-nav-${label.toLowerCase()}`}
              >
                <div className={`p-2 rounded-xl transition-colors ${isActive ? "bg-blue-600" : "bg-transparent"}`}>
                  <Icon size={20} className={isActive ? "text-white" : "text-slate-500"} />
                </div>
                <span className={`text-xs font-medium ${isActive ? "text-blue-600" : "text-slate-500"}`}>
                  {label}
                </span>
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
};

export default Navigation;
