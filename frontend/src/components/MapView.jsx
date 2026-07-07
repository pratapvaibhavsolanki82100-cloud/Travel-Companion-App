import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const greenIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});
const redIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});
const orangeIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

function FlyTo({ position }) {
  const map = useMap();
  useEffect(() => { if (position) map.flyTo(position, 13, { duration: 1.5 }); }, [position]);
  return null;
}
function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions?.length >= 2) map.fitBounds(L.latLngBounds(positions), { padding: [60, 60] });
  }, [positions]);
  return null;
}

const travelBgs = [
  "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1400&q=80",
  "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1400&q=80",
  "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1400&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400&q=80",
  "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1400&q=80",
];

const TRAVEL_MODES = [
  { value: "driving", label: "🚗 Driving", osrm: "driving" },
  { value: "walking", label: "🚶 Walking", osrm: "foot" },
  { value: "cycling", label: "🚲 Cycling", osrm: "bike" },
  { value: "train",   label: "🚆 Train",   osrm: null },
  { value: "bus",     label: "🚌 Bus",     osrm: null },
  { value: "flight",  label: "✈️ Flight",  osrm: null },
];

function getExternalLink(mode, from, to) {
  const enc = encodeURIComponent;
  if (mode === "train")  return "https://www.irctc.co.in/nget/train-search";
  if (mode === "bus")    return `https://www.redbus.in/bus-tickets/${enc(from.toLowerCase().replace(/,.*/, ""))}-to-${enc(to.toLowerCase().replace(/,.*/, ""))}`;
  if (mode === "flight") return `https://www.google.com/travel/flights?q=flights+from+${enc(from)}+to+${enc(to)}`;
  return null;
}

export default function MapView() {
  const [activeTab, setActiveTab]     = useState("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [routeFrom, setRouteFrom]     = useState("");
  const [routeTo, setRouteTo]         = useState("");
  const [travelMode, setTravelMode]   = useState("driving");
  const [routeInfo, setRouteInfo]     = useState(null);
  const [routePoints, setRoutePoints] = useState(null);
  const [externalInfo, setExternalInfo] = useState(null);
  const [isTracking, setIsTracking]   = useState(false);
  const [livePosition, setLivePosition] = useState(null);
  const [infoText, setInfoText]       = useState("Search a destination, plan a route, or track your live location.");
  const [suggestions, setSuggestions] = useState([]);
  const [bgIndex, setBgIndex]         = useState(0);
  const [hotelQuery, setHotelQuery]   = useState("");
  const [hotels, setHotels]           = useState([]);
  const [hotelCenter, setHotelCenter] = useState(null);
  const [hotelLoading, setHotelLoading] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const trackingRef = useRef(null);

  const defaultPosition = [22.5, 80.5];
  const indiaBounds = [[6, 68], [38, 98]];

  useEffect(() => {
    const interval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % travelBgs.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setInfoText("Searching..."); setSuggestions([]); setRoutePoints(null);
    try {
      const res  = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=1`, { headers: { "Accept-Language": "en" } });
      const data = await res.json();
      if (data.length > 0) {
        const p = data[0];
        setSearchResult({ position: [parseFloat(p.lat), parseFloat(p.lon)], name: p.display_name });
        setInfoText(`📍 Found: ${p.display_name}`);
      } else { setInfoText("Place not found. Try a different name."); }
    } catch { setInfoText("Search failed. Check your internet connection."); }
  };

  const handleSearchInput = async (val) => {
    setSearchQuery(val);
    if (val.length < 3) { setSuggestions([]); return; }
    try {
      const res  = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5`, { headers: { "Accept-Language": "en" } });
      const data = await res.json();
      setSuggestions(data.map((d) => ({ name: d.display_name, lat: d.lat, lon: d.lon })));
    } catch {}
  };

  const selectSuggestion = (s) => {
    setSearchQuery(s.name);
    setSearchResult({ position: [parseFloat(s.lat), parseFloat(s.lon)], name: s.name });
    setInfoText(`📍 ${s.name}`); setSuggestions([]);
  };

  const handleRouteWithMode = async (activeMode) => {
    if (!routeFrom.trim() || !routeTo.trim()) { setInfoText("Enter both origin and destination."); return; }
    setRoutePoints(null); setSearchResult(null); setExternalInfo(null);
    const modeConfig = TRAVEL_MODES.find((m) => m.value === activeMode);

    if (!modeConfig.osrm) {
      setInfoText(`Looking up ${modeConfig.label} options...`);
      try {
        const [fRes, tRes] = await Promise.all([
          fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(routeFrom)}&format=json&limit=1`).then((r) => r.json()),
          fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(routeTo)}&format=json&limit=1`).then((r) => r.json()),
        ]);
        if (fRes.length && tRes.length) {
          const fp = [parseFloat(fRes[0].lat), parseFloat(fRes[0].lon)];
          const tp = [parseFloat(tRes[0].lat), parseFloat(tRes[0].lon)];
          setRoutePoints({ from: fp, to: tp, fromName: routeFrom, toName: routeTo, path: [fp, tp], isDashed: true });
          const R = 6371, dLat = (tp[0]-fp[0])*Math.PI/180, dLon = (tp[1]-fp[1])*Math.PI/180;
          const a = Math.sin(dLat/2)**2 + Math.cos(fp[0]*Math.PI/180)*Math.cos(tp[0]*Math.PI/180)*Math.sin(dLon/2)**2;
          const dist = (R*2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(0);
          setExternalInfo({ mode: activeMode, label: modeConfig.label, dist, link: getExternalLink(activeMode, routeFrom, routeTo), from: routeFrom, to: routeTo });
          setInfoText(`${modeConfig.label} | ${routeFrom} → ${routeTo} | ~${dist} km`);
        } else { setInfoText("Could not find one or both locations."); }
      } catch { setInfoText("Failed to fetch location data."); }
      return;
    }

    setInfoText("Calculating route...");
    try {
      const [fRes, tRes] = await Promise.all([
        fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(routeFrom)}&format=json&limit=1`).then((r) => r.json()),
        fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(routeTo)}&format=json&limit=1`).then((r) => r.json()),
      ]);
      if (!fRes.length || !tRes.length) { setInfoText("Could not find one or both locations."); return; }
      const [fLat, fLon] = [parseFloat(fRes[0].lat), parseFloat(fRes[0].lon)];
      const [tLat, tLon] = [parseFloat(tRes[0].lat), parseFloat(tRes[0].lon)];
      const res  = await fetch(`https://router.project-osrm.org/route/v1/${modeConfig.osrm}/${fLon},${fLat};${tLon},${tLat}?overview=full&geometries=geojson`);
      const data = await res.json();
      if (data.routes?.length > 0) {
        const route = data.routes[0];
        const dist  = (route.distance / 1000).toFixed(1);
        const dur   = Math.round(route.duration / 60);
        setRouteInfo({ distance: dist, duration: dur });
        setRoutePoints({ from: [fLat, fLon], to: [tLat, tLon], fromName: routeFrom, toName: routeTo, path: route.geometry.coordinates.map(([ln, lt]) => [lt, ln]) });
        setInfoText(`${routeFrom} → ${routeTo} · ${dist} km · ${dur} mins`);
      } else { setInfoText("No route found between these locations."); }
    } catch { setInfoText("Route calculation failed. Check internet connection."); }
  };

  const searchHotelsNear = async (lat, lon, label) => {
    setHotelLoading(true); setHotels([]); setSelectedHotel(null);
    setRoutePoints(null); setSearchResult(null); setInfoText(`Finding hotels near ${label}...`);
    try {
      setHotelCenter({ position: [lat, lon], name: label });

      const query = `[out:json][timeout:25];node["tourism"="hotel"](around:6000,${lat},${lon});out body 25;`;
      const res  = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
      const data = await res.json();

      const R = 6371;
      const toRad = (d) => (d * Math.PI) / 180;
      const results = (data.elements || [])
        .filter((el) => el.tags?.name)
        .map((el) => {
          const dLat = toRad(el.lat - lat), dLon = toRad(el.lon - lon);
          const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat)) * Math.cos(toRad(el.lat)) * Math.sin(dLon / 2) ** 2;
          const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          return {
            id: el.id,
            name: el.tags.name,
            lat: el.lat,
            lon: el.lon,
            stars: el.tags.stars || null,
            phone: el.tags.phone || el.tags["contact:phone"] || null,
            website: el.tags.website || el.tags["contact:website"] || null,
            address: [el.tags["addr:housenumber"], el.tags["addr:street"], el.tags["addr:city"]].filter(Boolean).join(", "),
            dist: dist.toFixed(1),
          };
        })
        .sort((a, b) => a.dist - b.dist);

      setHotels(results);
      setInfoText(results.length ? `🏨 Found ${results.length} hotels near ${label}` : `No hotels found near ${label}. Try a bigger city nearby.`);
    } catch {
      setInfoText("Hotel search failed. Check your internet connection.");
    } finally {
      setHotelLoading(false);
    }
  };

  const handleHotelSearch = async () => {
    if (!hotelQuery.trim()) return;
    try {
      const geo = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(hotelQuery)}&format=json&limit=1`, { headers: { "Accept-Language": "en" } }).then((r) => r.json());
      if (!geo.length) { setInfoText("Place not found. Try a different name."); return; }
      const lat = parseFloat(geo[0].lat), lon = parseFloat(geo[0].lon);
      await searchHotelsNear(lat, lon, hotelQuery);
    } catch {
      setInfoText("Hotel search failed. Check your internet connection.");
    }
  };

  const handleHotelSearchNearMe = () => {
    if (!navigator.geolocation) { setInfoText("Geolocation not supported on this device."); return; }
    setHotelLoading(true); setInfoText("Getting your live location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let placeName = "your current location";
        try {
          const rev = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`, { headers: { "Accept-Language": "en" } }).then((r) => r.json());
          const addr = rev.address || {};
          placeName = addr.city || addr.town || addr.village || addr.suburb || addr.county || rev.display_name || placeName;
        } catch {
          // fall back to generic label if reverse geocoding fails
        }
        setHotelQuery(placeName);
        searchHotelsNear(latitude, longitude, placeName);
        // Open real hotel results for your exact live coordinates right away
        window.open(
          `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(placeName)}&latitude=${latitude}&longitude=${longitude}`,
          "_blank",
          "noopener,noreferrer"
        );
      },
      (err) => { setHotelLoading(false); setInfoText(`Location error: ${err.message}`); },
      { enableHighAccuracy: true }
    );
  };

  const openHotelWebsite = (h) => {
    if (h.website) {
      window.open(h.website, "_blank", "noopener,noreferrer");
    } else {
      const q = encodeURIComponent(`${h.name} hotel`);
      window.open(`https://www.google.com/search?q=${q}`, "_blank", "noopener,noreferrer");
    }
  };

  const selectHotel = (h) => {
    setSelectedHotel(h);
    setInfoText(`🏨 ${h.name}${h.dist ? ` · ${h.dist} km away` : ""}`);
  };

  const handleModeChange = (m) => {
    setTravelMode(m); setRouteInfo(null); setExternalInfo(null); setRoutePoints(null);
    if (routeFrom.trim() && routeTo.trim()) handleRouteWithMode(m);
    else setInfoText("Mode changed — enter locations and click Get Route.");
  };

  const toggleTracking = () => {
    if (isTracking) {
      navigator.geolocation.clearWatch(trackingRef.current);
      setIsTracking(false); setLivePosition(null); setInfoText("Live tracking stopped.");
    } else {
      if (!navigator.geolocation) { setInfoText("Geolocation not supported."); return; }
      setIsTracking(true); setRoutePoints(null); setInfoText("Getting your location...");
      trackingRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const coords = [pos.coords.latitude, pos.coords.longitude];
          setLivePosition(coords);
          setSearchResult({ position: coords, name: "📡 Your Live Location" });
          setInfoText(`📡 Live: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)} · ±${Math.round(pos.coords.accuracy)}m`);
        },
        (err) => setInfoText(`Location error: ${err.message}`),
        { enableHighAccuracy: true }
      );
    }
  };

  useEffect(() => () => { if (trackingRef.current) navigator.geolocation.clearWatch(trackingRef.current); }, []);

  const G = "#0C6E56", B = "rgba(255,255,255,0.14)", BG = "rgba(15,32,64,0.55)", W = "rgba(15,32,64,0.72)", T1 = "#f1f5f9", T2 = "#cbd5e1", T3 = "#94a3b8";

  return (
    <div style={styles.wrapper}>
      <div style={{ ...styles.bgImage, backgroundImage: `url(${travelBgs[bgIndex]})` }} />
      <div style={styles.bgOverlay} />
      <div style={styles.scroll}>
        <div style={{ maxWidth: "700px", margin: "0 auto", background: W, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderRadius: "14px", border: `1px solid ${B}`, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.35)" }}>

          {/* Header */}
          <div style={{ background: "linear-gradient(135deg, #0C6E56, #0a5544)", padding: "18px 24px" }}>
            <div style={{ fontFamily: "'Lora', serif", fontSize: "18px", fontWeight: "500", color: "#fff", marginBottom: "3px" }}>
              Map Explorer
            </div>
            <div style={{ fontSize: "11.5px", color: "rgba(255,255,255,0.75)", fontWeight: "300" }}>
              Search destinations · Plan routes · Live tracking — 100% free
            </div>
          </div>

          <div style={{ padding: "20px 24px" }}>

            {/* Tabs */}
            <div style={{ display: "flex", gap: "6px", marginBottom: "16px" }}>
              {[{ id: "search", label: "🔍 Search" }, { id: "hotel", label: "🏨 Hotels" }, { id: "route", label: "🛣️ Route" }, { id: "track", label: "📡 Live Track" }].map((t) => (
                <button key={t.id} onClick={() => setActiveTab(t.id)}
                  style={{ flex: 1, padding: "8px 10px", background: activeTab === t.id ? "rgba(16,185,129,0.18)" : BG, border: `1px solid ${activeTab === t.id ? "rgba(16,185,129,0.4)" : B}`, borderRadius: "8px", color: activeTab === t.id ? "#34d399" : T2, cursor: "pointer", fontSize: "12.5px", fontWeight: activeTab === t.id ? "500" : "400", fontFamily: "'Sora', sans-serif" }}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Search Panel */}
            {activeTab === "search" && (
              <div style={{ marginBottom: "12px", position: "relative" }}>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input style={{ flex: 1, background: BG, border: `1px solid ${B}`, borderRadius: "8px", padding: "9px 12px", color: T1, fontSize: "13px", outline: "none", fontFamily: "'Sora', sans-serif" }}
                    type="text" placeholder="Search destination (e.g. Taj Mahal, Agra)"
                    value={searchQuery} onChange={(e) => handleSearchInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()} />
                  <button onClick={handleSearch}
                    style={{ padding: "9px 18px", background: G, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "500", fontFamily: "'Sora', sans-serif", whiteSpace: "nowrap" }}>
                    Search
                  </button>
                </div>
                {suggestions.length > 0 && (
                  <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "rgba(15,32,64,0.95)", backdropFilter: "blur(20px)", border: `1px solid ${B}`, borderRadius: "8px", zIndex: 1000, maxHeight: "180px", overflowY: "auto", marginTop: "4px" }}>
                    {suggestions.map((s, i) => (
                      <div key={i} onClick={() => selectSuggestion(s)}
                        style={{ padding: "9px 14px", fontSize: "12.5px", color: T1, cursor: "pointer", borderBottom: `1px solid ${B}` }}>
                        📍 {s.name.length > 60 ? s.name.slice(0, 60) + "..." : s.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Hotel Panel */}
            {activeTab === "hotel" && (
              <div style={{ marginBottom: "12px" }}>
                <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                  <input style={{ flex: 1, background: BG, border: `1px solid ${B}`, borderRadius: "8px", padding: "9px 12px", color: T1, fontSize: "13px", outline: "none", fontFamily: "'Sora', sans-serif" }}
                    type="text" placeholder="Search hotels near (e.g. Agra, India)"
                    value={hotelQuery} onChange={(e) => setHotelQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleHotelSearch()} />
                  <button onClick={handleHotelSearch} disabled={hotelLoading}
                    style={{ padding: "9px 18px", background: G, color: "#fff", border: "none", borderRadius: "8px", cursor: hotelLoading ? "default" : "pointer", opacity: hotelLoading ? 0.6 : 1, fontSize: "13px", fontWeight: "500", fontFamily: "'Sora', sans-serif", whiteSpace: "nowrap" }}>
                    {hotelLoading ? "Searching…" : "Find Hotels"}
                  </button>
                </div>

                <button onClick={handleHotelSearchNearMe} disabled={hotelLoading}
                  style={{ width: "100%", padding: "9px", marginBottom: "12px", background: "rgba(96,165,250,0.15)", color: "#60a5fa", border: "1px solid rgba(96,165,250,0.35)", borderRadius: "8px", cursor: hotelLoading ? "default" : "pointer", opacity: hotelLoading ? 0.6 : 1, fontSize: "12.5px", fontWeight: "500", fontFamily: "'Sora', sans-serif" }}>
                  📍 Use My Live Location
                </button>

                {hotelCenter && (
                  <div style={{ marginBottom: "12px", background: BG, border: `1px solid ${B}`, borderRadius: "10px", overflow: "hidden" }}>
                    <div style={{ background: "rgba(16,185,129,0.18)", color: "#34d399", padding: "9px 14px", fontSize: "12.5px", fontWeight: "600", borderBottom: `1px solid ${B}` }}>
                      🏨 Hotels — {hotelQuery || hotelCenter.name}
                    </div>
                    <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div style={{ fontSize: "12px", color: T2, lineHeight: "1.6" }}>
                        🏨 Compare prices across Booking.com, MakeMyTrip & Goibibo. Free cancellation options usually available.
                      </div>
                      <a href={`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotelQuery || hotelCenter.name)}${hotelCenter.position ? `&latitude=${hotelCenter.position[0]}&longitude=${hotelCenter.position[1]}` : ""}`}
                        target="_blank" rel="noopener noreferrer"
                        style={{ display: "block", textAlign: "center", background: G, color: "#fff", padding: "9px", borderRadius: "8px", textDecoration: "none", fontWeight: "500", fontSize: "13px" }}>
                        Search Hotel Options on Booking.com →
                      </a>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <a href={`https://www.makemytrip.com/hotels/hotel-listing/?checkin=&checkout=&city=&country=IN&locusId=&locusType=city&roomStayQualifier=&searchText=${encodeURIComponent(hotelQuery || hotelCenter.name)}`}
                          target="_blank" rel="noopener noreferrer"
                          style={{ flex: 1, textAlign: "center", background: "rgba(255,255,255,0.06)", border: `1px solid ${B}`, color: T1, padding: "8px", borderRadius: "8px", textDecoration: "none", fontWeight: "500", fontSize: "12px" }}>
                          MakeMyTrip →
                        </a>
                        <a href={`https://www.goibibo.com/hotels/find-hotels/?city=${encodeURIComponent(hotelQuery || hotelCenter.name)}`}
                          target="_blank" rel="noopener noreferrer"
                          style={{ flex: 1, textAlign: "center", background: "rgba(255,255,255,0.06)", border: `1px solid ${B}`, color: T1, padding: "8px", borderRadius: "8px", textDecoration: "none", fontWeight: "500", fontSize: "12px" }}>
                          Goibibo →
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {hotels.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "260px", overflowY: "auto" }}>
                    {hotels.map((h) => (
                      <div key={h.id} onClick={() => selectHotel(h)}
                        style={{ background: selectedHotel?.id === h.id ? "rgba(245,158,11,0.15)" : BG, border: `1px solid ${selectedHotel?.id === h.id ? "rgba(245,158,11,0.4)" : B}`, borderRadius: "10px", padding: "10px 14px", cursor: "pointer" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                          <span style={{ fontSize: "13px", fontWeight: "600", color: T1 }}>🏨 {h.name}</span>
                          <span style={{ fontSize: "11.5px", color: "#fbbf24", whiteSpace: "nowrap" }}>{h.dist} km</span>
                        </div>
                        {h.stars && <div style={{ fontSize: "11.5px", color: "#fbbf24", marginTop: "2px" }}>{"⭐".repeat(Math.round(h.stars))}</div>}
                        {h.address && <div style={{ fontSize: "11.5px", color: T3, marginTop: "3px" }}>{h.address}</div>}
                        <div style={{ display: "flex", gap: "12px", marginTop: "4px", alignItems: "center" }}>
                          {h.phone && <span style={{ fontSize: "11px", color: T2 }}>📞 {h.phone}</span>}
                          <button onClick={(e) => { e.stopPropagation(); openHotelWebsite(h); }}
                            style={{ marginLeft: "auto", fontSize: "11px", color: "#fff", background: "rgba(37,99,235,0.85)", border: "none", borderRadius: "20px", padding: "4px 12px", cursor: "pointer", fontFamily: "'Sora', sans-serif" }}>
                            🌐 Open Website
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}


            {activeTab === "route" && (
              <div style={{ marginBottom: "12px" }}>
                <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                  <input style={{ flex: 1, background: BG, border: `1px solid ${B}`, borderRadius: "8px", padding: "9px 12px", color: T1, fontSize: "13px", outline: "none", fontFamily: "'Sora', sans-serif" }}
                    placeholder="From (e.g. Kanpur, India)" value={routeFrom} onChange={(e) => setRouteFrom(e.target.value)} />
                  <input style={{ flex: 1, background: BG, border: `1px solid ${B}`, borderRadius: "8px", padding: "9px 12px", color: T1, fontSize: "13px", outline: "none", fontFamily: "'Sora', sans-serif" }}
                    placeholder="To (e.g. Agra, India)" value={routeTo} onChange={(e) => setRouteTo(e.target.value)} />
                </div>

                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
                  {TRAVEL_MODES.map((m) => (
                    <button key={m.value} onClick={() => handleModeChange(m.value)}
                      style={{ padding: "5px 12px", background: travelMode === m.value ? "rgba(16,185,129,0.18)" : BG, border: `1px solid ${travelMode === m.value ? "rgba(16,185,129,0.4)" : B}`, borderRadius: "20px", color: travelMode === m.value ? "#34d399" : T2, cursor: "pointer", fontSize: "12px", fontFamily: "'Sora', sans-serif", whiteSpace: "nowrap" }}>
                      {m.label}
                    </button>
                  ))}
                </div>

                <button onClick={() => handleRouteWithMode(travelMode)}
                  style={{ width: "100%", padding: "10px", background: G, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "500", fontFamily: "'Sora', sans-serif" }}>
                  Get Route
                </button>

                {routeInfo && (
                  <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                    {[{ label: "Distance", value: `📏 ${routeInfo.distance} km` }, { label: "Duration", value: `⏱️ ${routeInfo.duration} mins` }].map((s) => (
                      <div key={s.label} style={{ flex: 1, background: BG, border: `1px solid ${B}`, borderRadius: "8px", padding: "12px", display: "flex", flexDirection: "column", gap: "3px" }}>
                        <span style={{ fontSize: "10.5px", color: T3 }}>{s.label}</span>
                        <span style={{ fontSize: "15px", fontWeight: "600", color: T1 }}>{s.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {externalInfo && (
                  <div style={{ marginTop: "12px", background: BG, border: `1px solid ${B}`, borderRadius: "10px", overflow: "hidden" }}>
                    <div style={{ background: "rgba(16,185,129,0.18)", color: "#34d399", padding: "9px 14px", fontSize: "12.5px", fontWeight: "600", borderBottom: `1px solid ${B}` }}>
                      {externalInfo.label} — {externalInfo.from} → {externalInfo.to}
                    </div>
                    <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div style={{ fontSize: "12px", color: T2 }}>Straight distance: ~{externalInfo.dist} km</div>
                      {externalInfo.mode === "train"  && <div style={{ fontSize: "12px", color: T2, lineHeight: "1.6" }}>🚆 Book on IRCTC. Rajdhani & Shatabdi are fastest. Check PNR after booking.</div>}
                      {externalInfo.mode === "bus"    && <div style={{ fontSize: "12px", color: T2, lineHeight: "1.6" }}>🚌 RedBus & AbhiBus have AC/non-AC options. Book 1 day in advance for weekends.</div>}
                      {externalInfo.mode === "flight" && <div style={{ fontSize: "12px", color: T2, lineHeight: "1.6" }}>✈️ Check IndiGo, Air India & SpiceJet. Book 2–3 weeks early for best prices.</div>}
                      <a href={externalInfo.link} target="_blank" rel="noopener noreferrer"
                        style={{ display: "block", textAlign: "center", background: G, color: "#fff", padding: "9px", borderRadius: "8px", textDecoration: "none", fontWeight: "500", fontSize: "13px" }}>
                        Search {externalInfo.label} Options →
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Track Panel */}
            {activeTab === "track" && (
              <div style={{ marginBottom: "12px" }}>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button onClick={toggleTracking}
                    style={{ flex: 1, padding: "10px", background: isTracking ? "rgba(239,68,68,0.18)" : "rgba(16,185,129,0.18)", color: isTracking ? "#f87171" : "#34d399", border: `1px solid ${isTracking ? "rgba(239,68,68,0.4)" : "rgba(16,185,129,0.4)"}`, borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "500", fontFamily: "'Sora', sans-serif" }}>
                    {isTracking ? "⏹️ Stop Tracking" : "▶️ Start Live Tracking"}
                  </button>
                  {isTracking && (
                    <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(16,185,129,0.18)", color: "#34d399", fontSize: "12px", padding: "5px 12px", borderRadius: "20px", border: `1px solid rgba(16,185,129,0.4)` }}>
                      <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#34d399", display: "inline-block" }} /> Live
                    </div>
                  )}
                </div>
                <p style={{ fontSize: "11.5px", color: T3, marginTop: "8px" }}>Your location appears as a marker, updated in real time.</p>
              </div>
            )}

            {/* Info bar */}
            <div style={{ background: BG, border: `1px solid ${B}`, borderRadius: "8px", padding: "9px 14px", fontSize: "12.5px", color: T2, minHeight: "38px", marginBottom: "12px" }}>
              {infoText}
            </div>

            {/* Map */}
            <div style={{ width: "100%", height: "400px", borderRadius: "10px", overflow: "hidden", border: "1px solid rgba(96,165,250,0.3)" }}>
              <MapContainer center={defaultPosition} zoom={5} minZoom={5} maxBounds={indiaBounds} maxBoundsViscosity={1.0} style={{ width: "100%", height: "100%", filter: "hue-rotate(200deg) saturate(1.2) brightness(0.95)" }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {searchResult && !routePoints && (<><FlyTo position={searchResult.position} /><Marker position={searchResult.position}><Popup>{searchResult.name.slice(0, 80)}</Popup></Marker></>)}
                {hotelCenter && activeTab === "hotel" && !selectedHotel && <FlyTo position={hotelCenter.position} />}
                {selectedHotel && <FlyTo position={[selectedHotel.lat, selectedHotel.lon]} />}
                {activeTab === "hotel" && hotels.map((h) => (
                  <Marker key={h.id} position={[h.lat, h.lon]} icon={orangeIcon} eventHandlers={{ click: () => selectHotel(h) }}>
                    <Popup>
                      <strong>{h.name}</strong>{h.stars ? ` · ${h.stars}★` : ""}<br />
                      {h.address && <>{h.address}<br /></>}
                      {h.dist} km away
                    </Popup>
                  </Marker>
                ))}
                {routePoints && (<>
                  <FitBounds positions={[routePoints.from, routePoints.to]} />
                  <Polyline positions={routePoints.path} pathOptions={{ color: travelMode==="train"?"#F59E0B":travelMode==="bus"?"#10B981":travelMode==="flight"?"#A855F7":G, weight: 4, opacity: 0.85, dashArray: routePoints.isDashed ? "10,10" : null }} />
                  <Marker position={routePoints.from} icon={redIcon}><Popup>Start: {routePoints.fromName}</Popup></Marker>
                  <Marker position={routePoints.to}   icon={greenIcon}><Popup>End: {routePoints.toName}</Popup></Marker>
                </>)}
                {livePosition && (<><FlyTo position={livePosition} /><Marker position={livePosition}><Popup>📡 You are here</Popup></Marker></>)}
              </MapContainer>
            </div>

            <p style={{ fontSize: "11px", color: T3, textAlign: "center", marginTop: "10px" }}>
              Powered by OpenStreetMap — 100% free, no API key required
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { position: "relative", display: "flex", flexDirection: "column", height: "calc(100vh - 120px)", overflow: "hidden" },
  bgImage: { position: "absolute", inset: 0, backgroundSize: "cover", backgroundPosition: "center", transition: "background-image 2s ease", zIndex: 0 },
  bgOverlay: { position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,22,40,0.85) 0%, rgba(10,22,40,0.75) 50%, rgba(10,22,40,0.95) 100%)", zIndex: 1 },
  scroll: { position: "relative", zIndex: 2, flex: 1, overflowY: "auto", padding: "20px 24px" },
};