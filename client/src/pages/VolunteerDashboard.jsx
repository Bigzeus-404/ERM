import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, CheckCircle, Navigation, LogOut, Compass, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import L from 'leaflet';

// Fix for default marker icons in Leaflet + Webpack/Vite
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Helper to update Map view center dynamically when coordinates change
const ChangeView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 13);
    }
  }, [center, map]);
  return null;
};

const VolunteerDashboard = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [location, setLocation] = useState([5.6037, -0.1870]);
  const [radius, setRadius] = useState(10); // Default to 10km
  const [activeIncidentId, setActiveIncidentId] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (user && user.home_lat && user.home_lng) {
      setLocation([parseFloat(user.home_lat), parseFloat(user.home_lng)]);
    } else {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation([pos.coords.latitude, pos.coords.longitude]),
        () => console.log("Using default location (Accra Central)")
      );
    }
  }, [user]);

  useEffect(() => {
    if (location) fetchNearby();
  }, [location, radius]);

  const fetchNearby = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/volunteers/nearby?lat=${location[0]}&lng=${location[1]}&radius=${radius}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIncidents(res.data);
    } catch (err) {
      console.error('Error fetching nearby emergencies:', err);
    }
  };

  const handleVerify = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/incidents/${id}/verify`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatusMsg('🟢 Incident status successfully updated to: Verified.');
      fetchNearby();
    } catch (err) {
      setStatusMsg('❌ Verification update failed.');
    }
  };

  const handleRespond = async (id, catDesc) => {
    try {
      const res = await axios.post(`http://localhost:5000/api/volunteers/incidents/${id}/respond`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setActiveIncidentId(id);
      setStatusMsg(`🚀 DISPATCH ROUTE ACTIVE: Navigating to ${catDesc} emergency at [${res.data.navigation.lat}, ${res.data.navigation.lng}].`);
      fetchNearby();
    } catch (err) {
      setStatusMsg('❌ Failed to assign dispatch response.');
    }
  };

  const handleLogoutClick = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">

      {/* Dynamic Header */}
      <nav className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex flex-wrap items-center justify-between shadow-md z-20">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">🚨</span>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center">
              CRISIS<span className="text-red-500">SYNC</span>
              <span className="ml-2 text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                Volunteer Field Dashboard
              </span>
            </h1>
            <p className="text-xs text-slate-400">Proximity Emergency Response Portal</p>
          </div>
        </div>

        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <Link to="/" className="text-xs text-slate-400 hover:text-white transition">Civilian Portal</Link>
          <Link to="/mesh-hub" className="text-xs text-slate-400 hover:text-white transition">📡 Innovation Hub</Link>
          <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-xs">
            👤 <span className="font-semibold text-slate-300">{user?.email || 'Field Volunteer'}</span>
          </div>
          <button
            onClick={handleLogoutClick}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
          >
            <LogOut size={13} /> Logout
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">

        {/* Left Side: Sidebar Panel with Live Proximity Controls */}
        <div className="w-full md:w-5/12 lg:w-4/12 bg-slate-900 border-r border-slate-800 flex flex-col h-full overflow-hidden">

          {/* Header & Range Filters */}
          <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-900/60">
            <h2 className="text-lg font-bold text-white flex items-center">
              <Compass className="text-red-500 mr-2 animate-spin-slow" size={20} />
              Nearby Incidents
            </h2>

            {/* Radius Range Selector */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400 font-semibold">
                <span>Proximity Filter Radius:</span>
                <span className="text-red-400 font-bold">{radius} KM</span>
              </div>
              <input
                type="range"
                min="2"
                max="50"
                step="1"
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
                className="w-full accent-red-500 h-1.5 bg-slate-950 rounded-lg cursor-pointer"
              />
            </div>

            {statusMsg && (
              <div className={`p-2.5 rounded text-xs border ${
                statusMsg.includes('SUCCESS') || statusMsg.includes('ACTIVE')
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
              }`}>
                {statusMsg}
              </div>
            )}
          </div>

          {/* List of Emergencies */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/20">
            {incidents.map((inc) => {
              const isActiveResponse = activeIncidentId === inc.id || inc.status === 'dispatched';
              return (
                <div
                  key={inc.id}
                  className={`border rounded-xl p-4 transition-all relative overflow-hidden ${
                    isActiveResponse
                      ? 'border-indigo-500 bg-indigo-500/5 shadow-lg shadow-indigo-500/5'
                      : 'border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      inc.priority === 'Critical' ? 'bg-red-600/20 text-red-400 border border-red-500/30' :
                      inc.priority === 'High' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                      'bg-slate-700/20 text-slate-400 border border-slate-600/30'
                    }`}>
                      {inc.priority}
                    </span>
                    <span className="text-slate-400 text-[10px] font-semibold">
                      📍 {inc.distance ? inc.distance.toFixed(2) : '0.00'} km away
                    </span>
                  </div>

                  <h3 className="font-extrabold text-white text-base flex items-center">
                    {inc.category === 'Fire' && '🔥'}
                    {inc.category === 'Medical' && '🚑'}
                    {inc.category === 'Traffic' && '🚗'}
                    {inc.category === 'Security' && '🛡️'}
                    <span className="ml-1.5">{inc.category} Incident</span>
                  </h3>

                  <p className="text-xs text-slate-400 mt-1 mb-4 leading-relaxed">{inc.description}</p>

                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-3">
                    Report Status: <span className={`font-bold ${inc.status === 'verified' ? 'text-emerald-400' : 'text-amber-400'}`}>{inc.status}</span>
                  </div>

                  {/* Operational Buttons */}
                  <div className="flex gap-2">
                    {inc.status === 'reported' && (
                      <button
                        onClick={() => handleVerify(inc.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-xs font-bold transition"
                      >
                        <CheckCircle size={13} /> Verify
                      </button>
                    )}
                    <button
                      onClick={() => handleRespond(inc.id, inc.category)}
                      disabled={inc.status === 'resolved' || inc.status === 'dispatched'}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                        inc.status === 'dispatched'
                          ? 'bg-indigo-950 border border-indigo-800 text-indigo-400 cursor-not-allowed'
                          : 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/10'
                      }`}
                    >
                      <Navigation size={13} /> {inc.status === 'dispatched' ? 'Dispatched' : 'Respond'}
                    </button>
                  </div>
                </div>
              );
            })}

            {incidents.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <p className="text-3xl mb-2">🌿</p>
                <p className="text-xs font-semibold">All quiet within {radius}km radius.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Interactive Live GIS Leaflet Map */}
        <div className="flex-1 h-full min-h-[300px] relative">
          <MapContainer center={location} zoom={13} className="h-full w-full bg-slate-900">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <ChangeView center={location} />

            {/* Volunteer Location Marker */}
            <Marker position={location}>
              <Popup>
                <div className="text-xs font-bold text-slate-900">Your Base Coordinates</div>
                <div className="text-[10px] text-slate-500 font-mono">[{location[0].toFixed(4)}, {location[1].toFixed(4)}]</div>
              </Popup>
            </Marker>

            {/* Incident Markers */}
            {incidents.map((inc) => (
              <Marker key={inc.id} position={[parseFloat(inc.latitude), parseFloat(inc.longitude)]}>
                <Popup>
                  <div className="p-1">
                    <span className="font-bold text-slate-900 text-sm">{inc.category} Incident</span>
                    <p className="text-xs text-slate-600 mt-1">{inc.description}</p>
                    <div className="mt-2 text-[10px] font-extrabold uppercase text-red-600 flex items-center justify-between">
                      <span>Status: {inc.status}</span>
                      <span>{inc.distance ? inc.distance.toFixed(1) : 0} km away</span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Map Overlay Indicator */}
          <div className="absolute bottom-4 right-4 bg-slate-900/90 border border-slate-800 p-2.5 rounded-lg text-[10px] z-[1000] text-slate-400 space-y-1">
            <div className="font-bold text-slate-200">Map Legend:</div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
              <span>You (Volunteer Base)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              <span>Active Proximity Incident</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default VolunteerDashboard;
