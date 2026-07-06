import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [homeLat, setHomeLat] = useState(5.6037);
  const [homeLng, setHomeLng] = useState(-0.1870);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister
      ? { email, password, role: 'volunteer', home_lat: homeLat, home_lng: homeLng }
      : { email, password };

    try {
      const response = await axios.post(`http://localhost:5000${endpoint}`, payload);
      login(response.data.user, response.data.token);
      navigate(response.data.user.role === 'admin' ? '/admin/portal' : '/volunteer/dashboard');
    } catch (err) {
      alert('Authentication failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="p-8 bg-white shadow-lg rounded-lg w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {isRegister ? 'Volunteer Registration' : 'Volunteer Login'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700">Email</label>
            <input
              type="email"
              className="w-full p-2 border rounded mt-1"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Password</label>
            <input
              type="password"
              className="w-full p-2 border rounded mt-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {isRegister && (
            <div className="mb-4 grid grid-cols-2 gap-2">
              <div>
                <label className="block text-gray-700">Home Lat</label>
                <input
                  type="number" step="any"
                  className="w-full p-2 border rounded mt-1"
                  value={homeLat}
                  onChange={(e) => setHomeLat(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-gray-700">Home Lng</label>
                <input
                  type="number" step="any"
                  className="w-full p-2 border rounded mt-1"
                  value={homeLng}
                  onChange={(e) => setHomeLng(e.target.value)}
                />
              </div>
            </div>
          )}
          <button className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition">
            {isRegister ? 'Register' : 'Login'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm">
          {isRegister ? 'Already have an account?' : 'Need an account?'}
          <button
            className="ml-1 text-blue-600 font-bold"
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? 'Login' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
