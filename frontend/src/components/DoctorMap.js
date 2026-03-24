import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { motion } from "framer-motion";
import { MapPin, Navigation, Phone, AlertCircle, Loader } from "lucide-react";

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const userIcon = L.divIcon({
  html: `<div style="width:16px;height:16px;background:#0284C7;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
  className: "",
});

export const DoctorMap = ({ disease, onClose }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setUserLocation([lat, lng]);

        try {
          const query = `[out:json][timeout:15];
(
  node["amenity"="hospital"](around:8000,${lat},${lng});
  node["amenity"="clinic"](around:8000,${lat},${lng});
  node["amenity"="doctors"](around:8000,${lat},${lng});
);
out body;`;

          const res = await fetch("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: query,
          });
          const data = await res.json();

          const places = (data.elements || [])
            .filter((el) => el.lat && el.lon)
            .slice(0, 10)
            .map((el) => ({
              id: el.id,
              name: el.tags?.name || el.tags?.amenity?.replace("_", " ") || "Medical Center",
              lat: el.lat,
              lng: el.lon,
              type: el.tags?.amenity || "clinic",
              phone: el.tags?.phone || el.tags?.["contact:phone"] || "",
              address: el.tags?.["addr:full"] || el.tags?.["addr:street"] || "",
            }));

          setDoctors(places);
        } catch {
          setError("Could not fetch nearby doctors. Please try manually searching.");
        }
        setLoading(false);
      },
      (err) => {
        setError("Location permission denied. Please enable location access.");
        setLoading(false);
      },
      { timeout: 10000 }
    );
  }, []);

  const openGoogleMaps = () => {
    const query = encodeURIComponent(`doctor near me ${disease || ""}`);
    window.open(`https://www.google.com/maps/search/${query}`, "_blank");
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/60 flex items-end md:items-center justify-center p-0 md:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      data-testid="doctor-map-overlay"
    >
      <motion.div
        className="bg-white w-full md:max-w-2xl rounded-t-3xl md:rounded-2xl overflow-hidden"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        style={{ maxHeight: "85vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <MapPin size={20} className="text-blue-600" />
            <h3 className="font-bold text-slate-800" style={{ fontFamily: "Manrope" }}>
              Nearest Doctors
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openGoogleMaps}
              className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full font-medium hover:bg-blue-100 transition-colors"
              data-testid="open-google-maps"
            >
              Open in Google Maps
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 transition-colors" data-testid="close-doctor-map">
              ✕
            </button>
          </div>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader size={32} className="text-blue-500 animate-spin" />
            <p className="text-slate-500 text-sm">Finding doctors near you...</p>
          </div>
        )}

        {error && !loading && (
          <div className="p-6 text-center">
            <AlertCircle size={40} className="text-orange-400 mx-auto mb-3" />
            <p className="text-slate-600 text-sm mb-4">{error}</p>
            <button
              onClick={openGoogleMaps}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-blue-700 transition-colors"
              data-testid="fallback-maps-btn"
            >
              Search on Google Maps
            </button>
          </div>
        )}

        {!loading && !error && userLocation && (
          <div className="overflow-auto" style={{ maxHeight: "calc(85vh - 70px)" }}>
            {/* Map */}
            <div style={{ height: "300px" }}>
              <MapContainer center={userLocation} zoom={14} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap contributors'
                />
                <Marker position={userLocation} icon={userIcon}>
                  <Popup>You are here</Popup>
                </Marker>
                {doctors.map((doc) => (
                  <Marker key={doc.id} position={[doc.lat, doc.lng]}>
                    <Popup>
                      <div>
                        <strong>{doc.name}</strong>
                        {doc.address && <p className="text-xs mt-1">{doc.address}</p>}
                        {doc.phone && <p className="text-xs mt-1">{doc.phone}</p>}
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            {/* Doctor list */}
            <div className="p-4 space-y-2">
              <p className="text-xs text-slate-500 font-medium mb-3">{doctors.length} facilities found nearby</p>
              {doctors.map((doc) => (
                <div key={doc.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Navigation size={14} className="text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm truncate">{doc.name}</p>
                    <p className="text-xs text-slate-500 capitalize mt-0.5">{doc.type.replace("_", " ")}</p>
                    {doc.address && <p className="text-xs text-slate-400 truncate">{doc.address}</p>}
                  </div>
                  {doc.phone && (
                    <a
                      href={`tel:${doc.phone}`}
                      className="p-2 bg-green-50 rounded-full text-green-600 hover:bg-green-100 flex-shrink-0"
                    >
                      <Phone size={14} />
                    </a>
                  )}
                </div>
              ))}
              {doctors.length === 0 && (
                <div className="text-center py-6">
                  <p className="text-slate-500 text-sm mb-3">No facilities found within 8km</p>
                  <button onClick={openGoogleMaps} className="text-blue-600 text-sm underline">
                    Search on Google Maps
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default DoctorMap;
