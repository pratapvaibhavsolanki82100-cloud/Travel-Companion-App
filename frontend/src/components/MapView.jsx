import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Green marker for destination
const greenIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Red marker for source
const redIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function FlyTo({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 13, { duration: 1.5 });
  }, [position]);
  return null;
}

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions && positions.length >= 2) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [60, 60] });
    }
  }, [positions]);
  return null;
}

export default function MapView() {
  const [activeTab, setActiveTab] = useState("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [routeFrom, setRouteFrom] = useState("");
  const [routeTo, setRouteTo] = useState("");
  const [travelMode, setTravelMode] = useState("driving");
  const [routeInfo, setRouteInfo] = useState(null);
  const [routePoints, setRoutePoints] = useState(null); // {from, to, path}
  const [isTracking, setIsTracking] = useState(false);
  const [livePosition, setLivePosition] = useState(null);
  const [infoText, setInfoText] = useState("Search a destination, plan a route, or track your live location.");
  const [suggestions, setSuggestions] = useState([]);
  const trackingRef = useRef(null);

  const defaultPosition = [20.5937, 78.9629];

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setInfoText("🔍 Searching...");
    setSuggestions([]);
    setRoutePoints(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      if (data.length > 0) {
        const place = data[0];
        setSearchResult({
          position: [parseFloat(place.lat), parseFloat(place.lon)],
          name: place.display_name,
        });
        setInfoText(`📍 Found: ${place.display_name}`);
      } else {
        setInfoText("❌ Place not found. Try a different name.");
      }
    } catch (e) {
      setInfoText("❌ Search failed. Check your internet connection.");
    }
  };

  const handleSearchInput = async (val) => {
    setSearchQuery(val);
    if (val.length < 3) { setSuggestions([]); return; }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      setSuggestions(data.map((d) => ({ name: d.display_name, lat: d.lat, lon: d.lon })));
    } catch {}
  };

  const selectSuggestion = (s) => {
    setSearchQuery(s.name);
    setSearchResult({ position: [parseFloat(s.lat), parseFloat(s.lon)], name: s.name });
    setInfoText(`📍 ${s.name}`);
    setSuggestions([]);
  };

  const handleRoute = async () => {
    if (!routeFrom.trim() || !routeTo.trim()) {
      setInfoText("⚠️ Enter both origin and destination.");
      return;
    }
    setInfoText("🔄 Calculating route...");
    setRoutePoints(null);
    setSearchResult(null);
    try {
      const [fromRes, toRes] = await Promise.all([
        fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(routeFrom)}&format=json&limit=1`).then(r => r.json()),
        fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(routeTo)}&format=json&limit=1`).then(r => r.json()),
      ]);
      if (!fromRes.length || !toRes.length) {
        setInfoText("❌ Could not find one or both locations.");
        return;
      }

      const fromLat = parseFloat(fromRes[0].lat);
      const fromLon = parseFloat(fromRes[0].lon);
      const toLat = parseFloat(toRes[0].lat);
      const toLon = parseFloat(toRes[0].lon);

      const fromCoord = `${fromLon},${fromLat}`;
      const toCoord = `${toLon},${toLat}`;
      const profile = travelMode === "cycling" ? "bike" : travelMode;

      const res = await fetch(
        `https://router.project-osrm.org/route/v1/${profile}/${fromCoord};${toCoord}?overview=full&geometries=geojson`
      );
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const dist = (route.distance / 1000).toFixed(1);
        const dur = Math.round(route.duration / 60);

        // Extract path coordinates from GeoJSON [lon, lat] → [lat, lon]
        const pathCoords = route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);

        setRouteInfo({ distance: dist, duration: dur });
        setRoutePoints({
          from: [fromLat, fromLon],
          to: [toLat, toLon],
          fromName: routeFrom,
          toName: routeTo,
          path: pathCoords,
        });
        setInfoText(`🗺️ ${routeFrom} → ${routeTo} | 📏 ${dist} km | ⏱️ ${dur} mins`);
      } else {
        setInfoText("❌ No route found between these locations.");
      }
    } catch (e) {
      setInfoText("❌ Route calculation failed. Check internet connection.");
    }
  };

  const toggleTracking = () => {
    if (isTracking) {
      navigator.geolocation.clearWatch(trackingRef.current);
      setIsTracking(false);
      setLivePosition(null);
      setInfoText("⏹️ Live tracking stopped.");
    } else {
      if (!navigator.geolocation) {
        setInfoText("❌ Geolocation not supported by your browser.");
        return;
      }
      setIsTracking(true);
      setRoutePoints(null);
      setInfoText("📡 Getting your location...");
      trackingRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const coords = [pos.coords.latitude, pos.coords.longitude];
          setLivePosition(coords);
          setSearchResult({ position: coords, name: "📡 Your Live Location" });
          setInfoText(`📡 Live: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)} | ±${Math.round(pos.coords.accuracy)}m accuracy`);
        },
        (err) => setInfoText(`❌ Location error: ${err.message}`),
        { enableHighAccuracy: true }
      );
    }
  };

  useEffect(() => {
    return () => {
      if (trackingRef.current) navigator.geolocation.clearWatch(trackingRef.current);
    };
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.heading}>🗺️ Map Explorer</h2>
        <p style={styles.subtext}>Search destinations, plan routes & track your live location — 100% free, no API key</p>

        {/* Tabs */}
        <div style={styles.tabRow}>
          {[
            { id: "search", label: "🔍 Search" },
            { id: "route",  label: "🛣️ Route"  },
            { id: "track",  label: "📡 Live Track" },
          ].map((t) => (
            <button
              key={t.id}
              style={{ ...styles.tabBtn, ...(activeTab === t.id ? styles.tabBtnActive : {}) }}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search Panel */}
        {activeTab === "search" && (
          <div style={styles.panel}>
            <div style={{ position: "relative" }}>
              <div style={styles.inputRow}>
                <input
                  style={{ ...styles.input, flex: 1 }}
                  type="text"
                  placeholder="Search destination (e.g. Taj Mahal, Agra, India)"
                  value={searchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
                <button style={styles.actionBtn} onClick={handleSearch}>Search</button>
              </div>
              {suggestions.length > 0 && (
                <div style={styles.suggestions}>
                  {suggestions.map((s, i) => (
                    <div key={i} style={styles.suggestionItem} onClick={() => selectSuggestion(s)}>
                      📍 {s.name.length > 60 ? s.name.slice(0, 60) + "..." : s.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Route Panel */}
        {activeTab === "route" && (
          <div style={styles.panel}>
            <div style={styles.inputRow}>
              <input
                style={{ ...styles.input, flex: 1 }}
                type="text"
                placeholder="From (e.g. New Delhi, India)"
                value={routeFrom}
                onChange={(e) => setRouteFrom(e.target.value)}
              />
              <input
                style={{ ...styles.input, flex: 1 }}
                type="text"
                placeholder="To (e.g. Agra, India)"
                value={routeTo}
                onChange={(e) => setRouteTo(e.target.value)}
              />
            </div>
            <div style={{ ...styles.inputRow, marginTop: "8px" }}>
              <select
                style={{ ...styles.select, flex: 1 }}
                value={travelMode}
                onChange={(e) => setTravelMode(e.target.value)}
              >
                <option value="driving">🚗 Driving</option>
                <option value="walking">🚶 Walking</option>
                <option value="cycling">🚲 Cycling</option>
              </select>
              <button style={styles.actionBtn} onClick={handleRoute}>Get Route</button>
            </div>
            {routeInfo && (
              <div style={styles.routeCard}>
                <div style={styles.routeStat}>
                  <span style={styles.routeLabel}>Distance</span>
                  <span style={styles.routeValue}>📏 {routeInfo.distance} km</span>
                </div>
                <div style={styles.routeStat}>
                  <span style={styles.routeLabel}>Duration</span>
                  <span style={styles.routeValue}>⏱️ {routeInfo.duration} mins</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Track Panel */}
        {activeTab === "track" && (
          <div style={styles.panel}>
            <div style={styles.inputRow}>
              <button
                style={{ ...styles.actionBtn, background: isTracking ? "#dc2626" : "#16a34a", flex: 1 }}
                onClick={toggleTracking}
              >
                {isTracking ? "⏹️ Stop Tracking" : "▶️ Start Live Tracking"}
              </button>
              {isTracking && (
                <div style={styles.liveBadge}>
                  <span style={styles.pulse} />
                  Live
                </div>
              )}
            </div>
            <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "8px" }}>
              Your location appears as a blue marker, updated in real time.
            </p>
          </div>
        )}

        {/* Info Bar */}
        <div style={styles.infoBar}>{infoText}</div>

        {/* Map */}
        <div style={styles.mapWrapper}>
          <MapContainer center={defaultPosition} zoom={5} style={{ width: "100%", height: "100%" }}>
            {/* ✅ Colorful OpenStreetMap */}
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {/* Search result marker */}
            {searchResult && !routePoints && (
              <>
                <FlyTo position={searchResult.position} />
                <Marker position={searchResult.position}>
                  <Popup>{searchResult.name.length > 80 ? searchResult.name.slice(0, 80) + "..." : searchResult.name}</Popup>
                </Marker>
              </>
            )}

            {/* ✅ Route: path line + source & destination markers */}
            {routePoints && (
              <>
                <FitBounds positions={[routePoints.from, routePoints.to]} />

                {/* Blue route path line */}
                <Polyline
                  positions={routePoints.path}
                  pathOptions={{ color: "#3b82f6", weight: 5, opacity: 0.85 }}
                />

                {/* Red marker = Source */}
                <Marker position={routePoints.from} icon={redIcon}>
                  <Popup>🔴 Start: {routePoints.fromName}</Popup>
                </Marker>

                {/* Green marker = Destination */}
                <Marker position={routePoints.to} icon={greenIcon}>
                  <Popup>🟢 End: {routePoints.toName}</Popup>
                </Marker>
              </>
            )}

            {/* Live tracking marker */}
            {livePosition && (
              <>
                <FlyTo position={livePosition} />
                <Marker position={livePosition}>
                  <Popup>📡 You are here</Popup>
                </Marker>
              </>
            )}
          </MapContainer>
        </div>

        <p style={{ fontSize: "11px", color: "#6b7280", textAlign: "center", marginTop: "8px" }}>
          Powered by OpenStreetMap — 100% free, no API key required
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { flex: 1, overflowY: "auto", padding: "20px", background: "#0f1117" },
  card: { maxWidth: "700px", margin: "0 auto", background: "#1a1d2e", borderRadius: "16px", padding: "24px", border: "1px solid #2d3159" },
  heading: { fontSize: "20px", fontWeight: "700", color: "#fff", marginBottom: "4px" },
  subtext: { fontSize: "13px", color: "#6b7280", marginBottom: "16px" },
  tabRow: { display: "flex", gap: "6px", marginBottom: "12px" },
  tabBtn: { flex: 1, padding: "8px 12px", background: "#0f1117", border: "1px solid #2d3159", borderRadius: "8px", color: "#6b7280", cursor: "pointer", fontSize: "13px", fontWeight: "500" },
  tabBtnActive: { background: "#1e3a5f", color: "#60a5fa", borderColor: "#2563eb55" },
  panel: { marginBottom: "12px" },
  inputRow: { display: "flex", gap: "8px", alignItems: "center" },
  input: { background: "#0f1117", border: "1px solid #2d3159", borderRadius: "8px", padding: "10px 12px", color: "#e2e8f0", fontSize: "14px", outline: "none" },
  select: { background: "#0f1117", border: "1px solid #2d3159", borderRadius: "8px", padding: "10px 12px", color: "#e2e8f0", fontSize: "14px", outline: "none" },
  actionBtn: { padding: "10px 18px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "14px", fontWeight: "600", whiteSpace: "nowrap" },
  infoBar: { background: "#0f1117", border: "1px solid #2d3159", borderRadius: "8px", padding: "10px 14px", fontSize: "13px", color: "#9ca3af", minHeight: "40px", marginBottom: "12px" },
  mapWrapper: { width: "100%", height: "420px", borderRadius: "12px", overflow: "hidden", border: "1px solid #2d3159", marginBottom: "8px" },
  liveBadge: { display: "inline-flex", alignItems: "center", gap: "6px", background: "#14532d", color: "#4ade80", fontSize: "12px", padding: "5px 12px", borderRadius: "99px", border: "1px solid #16a34a" },
  pulse: { width: "7px", height: "7px", borderRadius: "50%", background: "#22c55e", display: "inline-block" },
  suggestions: { position: "absolute", top: "100%", left: 0, right: 0, background: "#1a1d2e", border: "1px solid #2d3159", borderRadius: "8px", zIndex: 1000, maxHeight: "200px", overflowY: "auto" },
  suggestionItem: { padding: "10px 14px", fontSize: "13px", color: "#e2e8f0", cursor: "pointer", borderBottom: "1px solid #2d3159" },
  routeCard: { display: "flex", gap: "12px", marginTop: "10px" },
  routeStat: { flex: 1, background: "#0f1117", border: "1px solid #2d3159", borderRadius: "8px", padding: "12px", display: "flex", flexDirection: "column", gap: "4px" },
  routeLabel: { fontSize: "11px", color: "#6b7280" },
  routeValue: { fontSize: "16px", fontWeight: "700", color: "#fff" },
};
