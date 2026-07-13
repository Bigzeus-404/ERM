import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Shield, Trash2, AlertCircle, TrendingUp, CheckCheck, MapPin, Database, Server, LogOut, ArrowLeft } from 'lucide-react';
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

const AdminPortal = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, resolved: 0 });
  const [statusMsg, setStatusMsg] = useState('');
  const [mapCenter, setMapCenter] = useState([5.6037, -0.1870]);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/incidents', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIncidents(res.data);

      const total = res.data.length;
      const critical = res.data.filter(i => i.priority === 'Critical').length;
      const resolved = res.data.filter(i => i.status === 'resolved').length;
      setStats({ total, critical, resolved });

      // Update map center based on first incident if exists
      if (res.data.length > 0) {
        setMapCenter([parseFloat(res.data[0].latitude), parseFloat(res.data[0].longitude)]);
      }
    } catch (err) {
      console.error('Error fetching incidents:', err);
    }
  };

  const handleResolve = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/incidents/${id}/resolve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatusMsg('🟢 Incident status successfully updated to: Resolved.');
      fetchIncidents();
    } catch (err) {
      setStatusMsg('❌ Failed to mark incident as resolved.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this incident? This action is permanent.')) return;
    try {
      await axios.delete(`http://localhost:5000/api/incidents/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatusMsg('🗑️ Incident successfully deleted from relational systems.');
      fetchIncidents();
    } catch (err) {
      setStatusMsg('❌ Failed to delete incident.');
    }
  };

  const handleLogoutClick = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">

      {/* Top Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex flex-wrap items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">🚨</span>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center">
              CRISIS<span className="text-red-500">SYNC</span>
              <span className="ml-2 text-xs font-semibold bg-red-600/10 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full">
                HQ COMMAND PORTAL
              </span>
            </h1>
            <p className="text-xs text-slate-400">Emergency & Incident Telemetry Command</p>
          </div>
        </div>

        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <Link to="/" className="text-xs text-slate-400 hover:text-white transition">Civilian Portal</Link>
          <Link to="/mesh-hub" className="text-xs text-slate-400 hover:text-white transition">📡 Innovation Hub</Link>
          <button
            onClick={handleLogoutClick}
            className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
          >
            <LogOut size={13} /> Logout
          </button>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">

        {/* Dynamic KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-lg relative overflow-hidden">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Active Incidents</span>
              <p className="text-3xl font-black text-white">{stats.total}</p>
            </div>
            <div className="h-12 w-12 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center border border-blue-500/20">
              <Database size={24} />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 h-full w-1.5 bg-red-500" />
            <div className="space-y-1 pl-1.5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Critical Escalations</span>
              <p className="text-3xl font-black text-red-400">{stats.critical}</p>
            </div>
            <div className="h-12 w-12 bg-red-500/10 text-red-400 rounded-xl flex items-center justify-center border border-red-500/20">
              <AlertCircle size={24} />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 h-full w-1.5 bg-emerald-500" />
            <div className="space-y-1 pl-1.5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resolved Situations</span>
              <p className="text-3xl font-black text-emerald-400">{stats.resolved}</p>
            </div>
            <div className="h-12 w-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-500/20">
              <CheckCheck size={24} />
            </div>
          </div>
        </div>

        {statusMsg && (
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs text-emerald-400">
            {statusMsg}
          </div>
        )}

        {/* GIS Map and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Incidents Table */}
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-slate-800 bg-slate-900/60 flex justify-between items-center">
                <h3 className="text-lg font-bold text-white flex items-center">
                  <Server className="text-red-500 mr-2" size={18} /> Relational Datastore Telemetry
                </h3>
                <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full font-bold">
                  {incidents.length} Records Connected
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-850 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-4">Category</th>
                      <th className="p-4">Priority</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Location</th>
                      <th className="p-4">Description</th>
                      <th className="p-4 text-right">Operations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {incidents.map((inc) => (
                      <tr key={inc.id} className="hover:bg-slate-850/40 transition">
                        <td className="p-4 font-bold text-white flex items-center">
                          <span className="mr-1.5">
                            {inc.category === 'Fire' && '🔥'}
                            {inc.category === 'Medical' && '🚑'}
                            {inc.category === 'Traffic' && '🚗'}
                            {inc.category === 'Security' && '🛡️'}
                          </span>
                          {inc.category}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            inc.priority === 'Critical' ? 'bg-red-500/20 text-red-400 border border-red-500/20' :
                            inc.priority === 'High' ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {inc.priority}
                          </span>
                        </td>
                        <td className="p-4 capitalize">
                          <span className={`font-semibold ${
                            inc.status === 'resolved' ? 'text-emerald-400' :
                            inc.status === 'dispatched' ? 'text-indigo-400' :
                            inc.status === 'verified' ? 'text-blue-400' : 'text-amber-400 animate-pulse'
                          }`}>
                            {inc.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400 font-mono text-[10px]">
                          {parseFloat(inc.latitude).toFixed(3)}, {parseFloat(inc.longitude).toFixed(3)}
                        </td>
                        <td className="p-4 text-slate-300 max-w-xs truncate" title={inc.description}>
                          {inc.description}
                        </td>
                        <td className="p-4 text-right flex justify-end gap-3">
                          {inc.status !== 'resolved' && (
                            <button
                              onClick={() => handleResolve(inc.id)}
                              className="text-emerald-400 hover:text-emerald-300 transition"
                              title="Resolve Incident"
                            >
                              <CheckCheck size={16} />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(inc.id)}
                            className="text-red-400 hover:text-red-300 transition"
                            title="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {incidents.length === 0 && (
                      <tr>
                        <td colSpan="6" className="p-8 text-center text-slate-500 italic">
                          No incidents currently registered in relational systems.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 bg-slate-950/40 border-t border-slate-800 text-center text-slate-500 text-[10px]">
              * Anti-Spam Safeguards Active: Deleting reports deletes them from the system, pruning false signals.
            </div>
          </div>

          {/* Central Live GIS Map cluster */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl h-96 lg:h-auto flex flex-col">
            <div className="p-4 border-b border-slate-800">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center">
                <MapPin className="text-red-500 mr-2" size={14} /> Global Telemetry Map
              </h4>
            </div>

            <div className="flex-1 min-h-[300px]">
              <MapContainer center={mapCenter} zoom={12} className="h-full w-full bg-slate-950">
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {incidents.map((inc) => (
                  <Marker key={inc.id} position={[parseFloat(inc.latitude), parseFloat(inc.longitude)]}>
                    <Popup>
                      <div className="p-1">
                        <span className="font-bold text-slate-900">{inc.category} Incident</span>
                        <p className="text-[11px] text-slate-600 mt-1">{inc.description}</p>
                        <span className="text-[9px] font-bold text-red-600 uppercase">Status: {inc.status}</span>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>

        </div>

      </main>

      <footer className="border-t border-slate-800 bg-slate-950 p-4 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} CrisisSync. Unified Incident Management Network.
      </footer>
    </div>
  );
};

export default AdminPortal;
