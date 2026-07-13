import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft, KeyRound, Mail, MapPin } from 'lucide-react';

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [homeLat, setHomeLat] = useState(5.6037);
  const [homeLng, setHomeLng] = useState(-0.1870);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister
      ? { email, password, role: 'volunteer', home_lat: homeLat, home_lng: homeLng }
      : { email, password };

    try {
      const response = await axios.post(`http://localhost:5000${endpoint}`, payload);
      login(response.data.user, response.data.token);

      // Navigate to respective route
      if (response.data.user.role === 'admin') {
        navigate('/admin/portal');
      } else {
        navigate('/volunteer/dashboard');
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
        'Authentication failed. Please verify your credentials or check connection.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center font-sans relative px-4">

      {/* Decorative background gradients */}
      <div className="absolute top-1/4 left-1/4 h-[300px] w-[300px] bg-red-600/10 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-1/4 right-1/4 h-[300px] w-[300px] bg-indigo-600/10 blur-[120px] pointer-events-none rounded-full" />

      {/* Floating back home link */}
      <Link to="/" className="absolute top-6 left-6 text-slate-400 hover:text-white transition flex items-center gap-2 text-sm">
        <ArrowLeft size={16} /> Back to Civilian Portal
      </Link>

      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">

        {/* Brand header */}
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex h-12 w-12 bg-red-500/10 text-red-500 rounded-xl items-center justify-center border border-red-500/20 mb-2">
            <ShieldAlert size={26} />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            CRISIS<span className="text-red-500">SYNC</span>
          </h2>
          <p className="text-xs text-slate-400">
            {isRegister ? 'Create your responder account' : 'Access your command panel'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 bg-red-600/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-semibold">
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 text-slate-500" size={16} />
              <input
                type="email"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-600 focus:outline-none focus:border-red-500 text-sm"
                placeholder="volunteer@erms.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3 text-slate-500" size={16} />
              <input
                type="password"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-600 focus:outline-none focus:border-red-500 text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Home Coordinates for Registered Volunteers */}
          {isRegister && (
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                📍 Volunteer Home Location (10KM Proximity Base)
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500">Home Latitude</span>
                  <input
                    type="number"
                    step="any"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white text-xs focus:outline-none"
                    value={homeLat}
                    onChange={(e) => setHomeLat(parseFloat(e.target.value))}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500">Home Longitude</span>
                  <input
                    type="number"
                    step="any"
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white text-xs focus:outline-none"
                    value={homeLng}
                    onChange={(e) => setHomeLng(parseFloat(e.target.value))}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white font-bold p-3 rounded-xl text-sm transition-all shadow-lg shadow-red-600/10 uppercase tracking-wider mt-2"
          >
            {isRegister ? 'Complete Registration' : 'Establish Connection'}
          </button>
        </form>

        {/* Footer switch */}
        <p className="mt-6 text-center text-xs text-slate-400">
          {isRegister ? 'Already registered with CrisisSync?' : 'Need to join the responder pool?'}
          <button
            className="ml-1 text-red-400 hover:text-red-300 font-bold hover:underline"
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? 'Login Instead' : 'Create Account'}
          </button>
        </p>
      </div>

      <div className="mt-8 text-[11px] text-slate-500 flex flex-wrap gap-4 justify-center max-w-sm text-center leading-relaxed">
        <span>🔒 E2E Encryption protocols active. All session authentication uses signed secure JWT structures.</span>
      </div>
    </div>
  );
};

export default Login;
