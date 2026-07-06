import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, CheckCircle, Navigation } from 'lucide-react';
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

const ChangeView = ({ center }) => {
  const map = useMap();
  map.setView(center, 13);
  return null;
};

const VolunteerDashboard = () => {
  const { user, token } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [location, setLocation] = useState([5.6037, -0.1870]);

  useEffect(() => {
    // Attempt to get volunteer's specific location from profile or browser
    if (user && user.home_lat && user.home_lng) {
      setLocation([user.home_lat, user.home_lng]);
    } else {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation([pos.coords.latitude, pos.coords.longitude]),
        () => console.log("Using default location")
      );
    }
  }, [user]);

  useEffect(() => {
    if (location) fetchNearby();
  }, [location]);

  const fetchNearby = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/volunteers/nearby?lat=${location[0]}&lng=${location[1]}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIncidents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerify = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/incidents/${id}/verify`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNearby();
    } catch (err) {
      alert('Verification failed');
    }
  };

  const handleRespond = async (id) => {
    try {
      const res = await axios.post(`http://localhost:5000/api/volunteers/incidents/${id}/respond`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Response registered! Navigating to: ' + JSON.stringify(res.data.navigation));
      fetchNearby();
    } catch (err) {
      alert('Response failed');
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar / Dash-bar */}
      <div className="w-1/3 bg-white shadow-xl overflow-y-auto p-4 z-10">
        <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <AlertTriangle className="text-red-500" /> Emergencies Nearby
        </h1>
        <div className="space-y-4">
          {incidents.map(incident => (
            <div key={incident.id} className="border rounded-lg p-4 shadow-sm hover:shadow-md transition bg-red-50">
              <div className="flex justify-between items-start mb-2">
                <span className={`px-2 py-1 rounded text-xs font-bold text-white ${
                  incident.priority === 'Critical' ? 'bg-red-600' : 'bg-orange-500'
                }`}>
                  {incident.priority}
                </span>
                <span className="text-gray-500 text-xs">{(incident.distance).toFixed(2)} km away</span>
              </div>
              <h3 className="font-bold text-lg">{incident.category}</h3>
              <p className="text-sm text-gray-600 mb-4">{incident.description}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleVerify(incident.id)}
                  className="flex-1 flex items-center justify-center gap-1 bg-green-600 text-white py-2 rounded text-sm font-semibold hover:bg-green-700"
                >
                  <CheckCircle size={16} /> Verify
                </button>
                <button
                  onClick={() => handleRespond(incident.id)}
                  className="flex-1 flex items-center justify-center gap-1 bg-blue-600 text-white py-2 rounded text-sm font-semibold hover:bg-blue-700"
                >
                  <Navigation size={16} /> Respond
                </button>
              </div>
            </div>
          ))}
          {incidents.length === 0 && <p className="text-gray-500 text-center">No emergencies reported nearby.</p>}
        </div>
      </div>

      {/* Map View */}
      <div className="flex-1 relative">
        <MapContainer center={location} zoom={13} className="h-full w-full">
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <ChangeView center={location} />
          {incidents.map(incident => (
            <Marker key={incident.id} position={[incident.latitude, incident.longitude]}>
              <Popup>
                <div className="font-bold">{incident.category}</div>
                <div>{incident.description}</div>
                <div className="mt-2 text-xs font-semibold text-red-600 uppercase">{incident.status}</div>
              </Popup>
            </Marker>
          ))}
          <Marker position={location}>
            <Popup>You are here</Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
