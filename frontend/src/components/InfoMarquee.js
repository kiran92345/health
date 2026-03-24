import React from "react";
import Marquee from "react-fast-marquee";
import { Heart, Shield, Zap, Award, Star, Info } from "lucide-react";

const infoItems = [
  { icon: Heart, text: "Your heart pumps 2,000 gallons of blood daily", color: "text-red-500" },
  { icon: Shield, text: "Regular exercise reduces disease risk by 30%", color: "text-blue-500" },
  { icon: Zap, text: "Sleep 7-9 hours for optimal brain function", color: "text-yellow-500" },
  { icon: Award, text: "Drinking 8 glasses of water daily boosts metabolism", color: "text-cyan-500" },
  { icon: Star, text: "AI can detect early disease patterns accurately", color: "text-purple-500" },
  { icon: Info, text: "Early detection is the key to successful treatment", color: "text-green-500" },
  { icon: Heart, text: "Meditation reduces stress hormones by 20%", color: "text-pink-500" },
  { icon: Shield, text: "Vitamin D deficiency affects 1 billion people worldwide", color: "text-orange-500" },
  { icon: Zap, text: "Symptoms analyzed in seconds with our AI engine", color: "text-blue-600" },
  { icon: Award, text: "100% private — your health data stays secure", color: "text-emerald-500" },
];

export const InfoMarquee = () => {
  return (
    <div className="w-full py-4" data-testid="info-marquee">
      <Marquee speed={45} gradient={false} pauseOnHover>
        <div className="flex gap-4 pr-4">
          {infoItems.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                className="flex items-center gap-3 px-5 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm min-w-max"
              >
                <div className={`w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0`}>
                  <Icon size={16} className={item.color} />
                </div>
                <p className="text-sm text-slate-600 font-medium max-w-xs">{item.text}</p>
              </div>
            );
          })}
        </div>
      </Marquee>
    </div>
  );
};

export default InfoMarquee;
