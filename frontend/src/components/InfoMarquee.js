import React from "react";
import Marquee from "react-fast-marquee";
import { Heart, Shield, Zap, Award, Star, Info, Apple, Droplets } from "lucide-react";

const items = [
  { icon: Heart, text: "Your heart pumps 2,000 gallons of blood daily", bg: "#FFD0D0", ic: "#FF375F" },
  { icon: Shield, text: "Regular exercise reduces disease risk by 30%", bg: "#E8E4FF", ic: "#7C6FF7" },
  { icon: Zap, text: "Sleep 7–9 hours for optimal brain function", bg: "#FFE8B0", ic: "#FF9F0A" },
  { icon: Droplets, text: "Drink 8 glasses of water to boost metabolism", bg: "#B8F0F0", ic: "#30B0C7" },
  { icon: Star, text: "AI detects early disease patterns accurately", bg: "#E8E4FF", ic: "#7C6FF7" },
  { icon: Info, text: "Early detection is key to successful treatment", bg: "#C2FFD2", ic: "#34C759" },
  { icon: Heart, text: "Meditation reduces stress hormones by 20%", bg: "#FFD0D0", ic: "#FF375F" },
  { icon: Apple, text: "A balanced diet prevents 80% of lifestyle diseases", bg: "#C2FFD2", ic: "#34C759" },
  { icon: Zap, text: "Symptoms analysed in seconds with Gemini AI", bg: "#E8E4FF", ic: "#7C6FF7" },
  { icon: Award, text: "100% private — your health data stays secure", bg: "#FFE8B0", ic: "#FF9F0A" },
];

export const InfoMarquee = () => (
  <div className="w-full" data-testid="info-marquee">
    <Marquee speed={42} gradient={false} pauseOnHover>
      <div className="flex gap-3 pr-3">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-3 rounded-[18px] min-w-max"
              style={{ background: item.bg }}
            >
              <div className="w-7 h-7 rounded-full bg-white/50 flex items-center justify-center flex-shrink-0">
                <Icon size={14} style={{ color: item.ic }} />
              </div>
              <p className="text-xs font-semibold max-w-[220px]" style={{ color: item.ic }}>
                {item.text}
              </p>
            </div>
          );
        })}
      </div>
    </Marquee>
  </div>
);

export default InfoMarquee;
