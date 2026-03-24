import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Navigation, Phone, Loader, Stethoscope, AlertCircle, ExternalLink } from "lucide-react";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41],
});

const userIcon = L.divIcon({
  html: `<div style="width:14px;height:14px;background:#7C6FF7;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(124,111,247,0.5)"></div>`,
  iconSize: [14, 14], iconAnchor: [7, 7], className: "",
});

const SPECIALTY_COLORS = {
  "Cardiologist": "#FF375F", "Pulmonologist": "#32ADE6", "Gastroenterologist": "#34C759",
  "Dermatologist": "#FF9F0A", "Neurologist": "#7C6FF7", "Orthopedic Specialist": "#30B0C7",
  "Nephrologist": "#5AC8FA", "Endocrinologist": "#FF9500", "Ophthalmologist": "#64D2FF",
  "ENT Specialist": "#30D158", "Psychiatrist": "#BF5AF2", "Hematologist": "#FF453A",
  "Rheumatologist/Immunologist": "#FF9F0A", "General Physician": "#8E8E93",
};

export const HospitalRecommendation = ({ diseaseName, specialistType }) => {
  const [expanded, setExpanded] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const specialtyColor = SPECIALTY_COLORS[specialistType] || "#7C6FF7";

  const fetchHospitals = () => {
    setExpanded(true);
    if (userLocation) return;
    setLoading(true);

    if (!navigator.geolocation) {
      setError("Geolocation not supported in this browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setUserLocation([lat, lng]);
        try {
          const query = `[out:json][timeout:15];(
node["amenity"="hospital"](around:8000,${lat},${lng});
node["amenity"="clinic"](around:8000,${lat},${lng});
node["amenity"="doctors"](around:8000,${lat},${lng});
);out body;`;
          const res = await fetch("https://overpass-api.de/api/interpreter", {
            method: "POST", body: query,
          });
          const data = await res.json();
          const places = (data.elements || [])
            .filter(e => e.lat && e.lon)
            .slice(0, 10)
            .map(e => ({
              id: e.id,
              name: e.tags?.name || (e.tags?.amenity?.replace("_", " ") + " Center") || "Medical Facility",
              lat: e.lat, lng: e.lon,
              type: e.tags?.amenity || "clinic",
              phone: e.tags?.phone || e.tags?.["contact:phone"] || "",
              address: e.tags?.["addr:full"] || e.tags?.["addr:street"] || "",
            }));
          setHospitals(places);
        } catch {
          setError("Could not fetch nearby hospitals. Try Google Maps.");
        }
        setLoading(false);
      },
      () => { setError("Location access denied."); setLoading(false); },
      { timeout: 10000 }
    );
  };

  const openGoogleMaps = () => {
    const q = encodeURIComponent(`${specialistType || "hospital"} near me`);
    window.open(`https://www.google.com/maps/search/${q}`, "_blank");
  };

  return (
    <div className="rounded-[24px] overflow-hidden shadow-sm bg-white" data-testid="hospital-recommendation">
      {/* Header — always visible */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0"
              style={{ background: specialtyColor + "20" }}>
              <Stethoscope size={20} style={{ color: specialtyColor }} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">Recommended Specialist</p>
              <p className="font-extrabold text-[#1C1C1E] text-base" style={{ fontFamily: "Manrope" }}>
                {specialistType || "General Physician"}
              </p>
              {diseaseName && (
                <p className="text-xs text-slate-500 mt-0.5">For: <span className="font-semibold">{diseaseName}</span></p>
              )}
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={fetchHospitals}
            className="flex items-center gap-1.5 text-xs font-extrabold px-4 py-2.5 rounded-full text-white flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${specialtyColor}, ${specialtyColor}dd)` }}
            data-testid="find-hospitals-btn"
          >
            <MapPin size={13} />
            Find Nearby
          </motion.button>
        </div>
      </div>

      {/* Expanded section */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-slate-50">
              {loading && (
                <div className="flex items-center gap-3 py-6 justify-center">
                  <Loader size={20} className="text-[#7C6FF7] animate-spin" />
                  <p className="text-sm text-slate-500">Finding hospitals near you...</p>
                </div>
              )}

              {error && !loading && (
                <div className="flex flex-col items-center py-6 gap-3">
                  <AlertCircle size={28} className="text-orange-400" />
                  <p className="text-sm text-slate-500 text-center">{error}</p>
                  <button onClick={openGoogleMaps}
                    className="flex items-center gap-1.5 text-sm font-bold text-white px-5 py-2.5 rounded-full"
                    style={{ background: "linear-gradient(135deg, #7C6FF7, #5B52E0)" }}
                    data-testid="fallback-maps-btn">
                    <ExternalLink size={14} />
                    Open Google Maps
                  </button>
                </div>
              )}

              {!loading && !error && userLocation && (
                <>
                  {/* Mini map */}
                  <div className="rounded-[18px] overflow-hidden mt-3 mb-3" style={{ height: 200 }}>
                    <MapContainer center={userLocation} zoom={14} style={{ height: "100%", width: "100%" }}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
                      <Marker position={userLocation} icon={userIcon}>
                        <Popup>You are here</Popup>
                      </Marker>
                      {hospitals.map(h => (
                        <Marker key={h.id} position={[h.lat, h.lng]}>
                          <Popup><strong>{h.name}</strong>{h.address && <><br />{h.address}</>}</Popup>
                        </Marker>
                      ))}
                    </MapContainer>
                  </div>

                  {/* Hospital list */}
                  <p className="text-xs text-slate-400 font-bold mb-2">{hospitals.length} facilities found nearby</p>
                  <div className="space-y-2">
                    {hospitals.map(h => (
                      <div key={h.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-[16px]">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ background: specialtyColor + "20" }}>
                          <Navigation size={14} style={{ color: specialtyColor }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-[#1C1C1E] text-sm truncate">{h.name}</p>
                          <p className="text-xs text-slate-400 capitalize">{h.type.replace("_", " ")}</p>
                          {h.address && <p className="text-xs text-slate-400 truncate">{h.address}</p>}
                        </div>
                        {h.phone && (
                          <a href={`tel:${h.phone}`}
                            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ background: "#C2FFD2" }}>
                            <Phone size={13} className="text-green-700" />
                          </a>
                        )}
                      </div>
                    ))}
                    {hospitals.length === 0 && (
                      <div className="text-center py-4">
                        <p className="text-sm text-slate-400 mb-2">No facilities found within 8km</p>
                        <button onClick={openGoogleMaps} className="text-sm font-bold text-[#7C6FF7] underline">
                          Search on Google Maps
                        </button>
                      </div>
                    )}
                  </div>

                  <button onClick={openGoogleMaps}
                    className="w-full mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#7C6FF7] py-2">
                    <ExternalLink size={12} />
                    Open in Google Maps
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HospitalRecommendation;
