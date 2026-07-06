import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Shield, Trash2, AlertCircle, TrendingUp, CheckCheck } from 'lucide-react';

const AdminPortal = () => {
  const { token } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, resolved: 0 });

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
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolve = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/incidents/${id}/resolve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchIncidents();
    } catch (err) {
      alert('Resolution failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this incident?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/incidents/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchIncidents();
    } catch (err) {
      alert('Delete failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
          <Shield className="text-blue-600" size={32} /> ERMS Admin Command
        </h1>
        <div className="flex gap-4">
          <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-4">
            <TrendingUp className="text-green-500" />
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold">Total Incidents</p>
              <p className="text-xl font-bold">{stats.total}</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-4 border-l-4 border-red-500">
            <AlertCircle className="text-red-500" />
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold">Critical</p>
              <p className="text-xl font-bold">{stats.critical}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-4 font-bold text-gray-700">Category</th>
              <th className="p-4 font-bold text-gray-700">Priority</th>
              <th className="p-4 font-bold text-gray-700">Status</th>
              <th className="p-4 font-bold text-gray-700">Location</th>
              <th className="p-4 font-bold text-gray-700">Description</th>
              <th className="p-4 font-bold text-gray-700 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map(incident => (
              <tr key={incident.id} className="border-b hover:bg-gray-50">
                <td className="p-4 font-semibold">{incident.category}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    incident.priority === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {incident.priority}
                  </span>
                </td>
                <td className="p-4">
                  <span className="capitalize text-sm font-medium text-gray-600">{incident.status}</span>
                </td>
                <td className="p-4 text-sm text-gray-500">
                  {Number(incident.latitude).toFixed(4)}, {Number(incident.longitude).toFixed(4)}
                </td>
                <td className="p-4 text-sm text-gray-600 truncate max-w-xs">{incident.description}</td>
                <td className="p-4 text-right flex justify-end gap-2">
                  {incident.status !== 'resolved' && (
                    <button
                      onClick={() => handleResolve(incident.id)}
                      className="text-green-500 hover:text-green-700 transition"
                      title="Finalize / Resolve"
                    >
                      <CheckCheck size={20} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(incident.id)}
                    className="text-red-500 hover:text-red-700 transition"
                    title="Delete"
                  >
                    <Trash2 size={20} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPortal;
