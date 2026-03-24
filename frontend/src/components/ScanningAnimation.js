import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Activity, Brain, FileText, CheckCircle } from "lucide-react";

const steps = [
  { icon: Brain, label: "Extracting symptom keywords...", delay: 0 },
  { icon: Activity, label: "Identifying medical patterns...", delay: 1.2 },
  { icon: FileText, label: "Generating health report...", delay: 2.4 },
  { icon: CheckCircle, label: "Finalising analysis...", delay: 3.6 },
];

export const ScanningAnimation = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timers = steps.map((s, i) => setTimeout(() => setCurrentStep(i), s.delay * 1000));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="scanning-overlay" data-testid="scanning-animation">
      <div className="flex flex-col items-center gap-8 max-w-xs w-full px-6">
        {/* Central pulse */}
        <div className="relative w-28 h-28">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0 rounded-full"
              style={{ border: "2px solid #7C6FF7" }}
              initial={{ scale: 0.9, opacity: 0.7 }}
              animate={{ scale: 2 + i * 0.5, opacity: 0 }}
              transition={{ duration: 2, delay: i * 0.6, repeat: Infinity, ease: "easeOut" }}
            />
          ))}
          <motion.div
            className="absolute inset-0 rounded-full flex items-center justify-center shadow-2xl"
            style={{ background: "linear-gradient(135deg, #7C6FF7, #5B52E0)" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <Activity size={38} className="text-white" />
          </motion.div>
        </div>

        {/* Steps */}
        <div className="w-full space-y-3">
          {steps.map((step, i) => {
            const Icon = step.icon;
            const done = i <= currentStep;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: done ? 1 : 0.3, x: 0 }}
                transition={{ delay: step.delay, duration: 0.35 }}
                className="flex items-center gap-3"
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
                  style={{ background: done ? "#7C6FF7" : "#E8E4FF" }}
                >
                  {i < currentStep
                    ? <CheckCircle size={15} className="text-white" />
                    : <Icon size={15} style={{ color: done ? "#FFFFFF" : "#C7B8F0" }} />
                  }
                </div>
                <span className={`text-sm font-semibold transition-colors ${done ? "text-[#1C1C1E]" : "text-[#C7C7CC]"}`}>
                  {step.label}
                </span>
                {i === currentStep && (
                  <div className="flex gap-1 ml-auto">
                    {[0, 1, 2].map((dot) => (
                      <motion.div
                        key={dot}
                        className="w-1.5 h-1.5 rounded-full bg-[#7C6FF7]"
                        animate={{ scale: [1, 1.6, 1] }}
                        transition={{ duration: 0.55, delay: dot * 0.15, repeat: Infinity }}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        <motion.p
          className="text-sm text-[#8E8E93] font-medium"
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
