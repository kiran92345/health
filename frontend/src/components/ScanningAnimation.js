import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Brain, FileText, CheckCircle } from "lucide-react";

const steps = [
  { icon: Brain, label: "Extracting symptom keywords...", delay: 0 },
  { icon: Activity, label: "Identifying medical patterns...", delay: 1.2 },
  { icon: FileText, label: "Generating health report...", delay: 2.4 },
  { icon: CheckCircle, label: "Finalising analysis...", delay: 3.6 },
];

export const ScanningAnimation = ({ language = "english" }) => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timers = steps.map((step, i) =>
      setTimeout(() => setCurrentStep(i), step.delay * 1000)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="scanning-overlay" data-testid="scanning-animation">
      <div className="flex flex-col items-center gap-8 max-w-sm w-full px-8">
        {/* Central animation */}
        <div className="relative w-32 h-32">
          {/* Outer pulse rings */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0 rounded-full border-2 border-blue-400"
              initial={{ scale: 0.8, opacity: 0.8 }}
              animate={{ scale: 2 + i * 0.5, opacity: 0 }}
              transition={{
                duration: 2,
                delay: i * 0.6,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          ))}
          {/* Center icon */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-blue-600 rounded-full shadow-xl shadow-blue-200"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <Activity size={40} className="text-white" />
          </motion.div>
        </div>

        {/* Steps */}
        <div className="w-full space-y-3">
          {steps.map((step, i) => {
            const Icon = step.icon;
            const isDone = i <= currentStep;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: isDone ? 1 : 0.3, x: 0 }}
                transition={{ delay: step.delay, duration: 0.4 }}
                className="flex items-center gap-3"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${isDone ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                  {i < currentStep ? (
                    <CheckCircle size={16} />
                  ) : (
                    <Icon size={16} />
                  )}
                </div>
                <span className={`text-sm font-medium transition-colors ${isDone ? "text-slate-800" : "text-slate-400"}`}>
                  {step.label}
                </span>
                {i === currentStep && (
                  <motion.div
                    className="flex gap-1 ml-auto"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {[0, 1, 2].map((dot) => (
                      <motion.div
                        key={dot}
                        className="w-1.5 h-1.5 rounded-full bg-blue-500"
                        animate={{ scale: [1, 1.5, 1] }}
                        transition={{ duration: 0.6, delay: dot * 0.15, repeat: Infinity }}
                      />
                    ))}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        <motion.p
          className="text-slate-500 text-sm text-center"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Powered by Gemini AI
        </motion.p>
      </div>
    </div>
  );
};

export default ScanningAnimation;
