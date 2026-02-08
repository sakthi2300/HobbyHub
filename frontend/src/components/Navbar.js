import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthed = !!localStorage.getItem('token');
  const [reqCount, setReqCount] = useState(0);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        if (!isAuthed) return;
        const meRaw = localStorage.getItem('user');
        if (!meRaw) return;
        const me = JSON.parse(meRaw);
        const res = await api.get(`/friends/requests/${me.id}`);
        setReqCount((res.data || []).length);
      } catch {}
    };
    load();
  }, [isAuthed]);

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="backdrop-blur bg-white/70 dark:bg-[#0b1220]/60 shadow-glow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <motion.h1 initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }} className="text-2xl font-bold bg-gradient-to-r from-glow-teal to-glow-violet bg-clip-text text-transparent">ConnectZone</motion.h1>
            </Link>
          </div>

          <div className="hidden md:flex items-center mx-6 flex-1 max-w-xl">
            <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key==='Enter' && navigate(`/dashboard`)} className="w-full px-4 py-2 rounded-xl border bg-white/70 focus:outline-none focus:ring-2 focus:ring-glow-blueviolet" placeholder="Search users or groups..." />
          </div>

          <div className="flex items-center space-x-6">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/') 
                  ? 'text-primary-600 bg-primary-50' 
                  : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
              }`}
            >
              Home
            </Link>
            {isAuthed && (
              <Link
                to="/dashboard"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/dashboard') 
                    ? 'text-primary-600 bg-primary-50' 
                    : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                Dashboard
              </Link>
            )}
            <Link
              to="/create-group"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/create-group') 
                  ? 'text-primary-600 bg-primary-50' 
                  : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
              }`}
            >
              Create Group
            </Link>
            <Link
              to="/find-group"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/find-group') 
                  ? 'text-primary-600 bg-primary-50' 
                  : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
              }`}
            >
              Find Group
            </Link>
            {isAuthed && (
              <Link
                to="/chat"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/chat') 
                    ? 'text-primary-600 bg-primary-50' 
                    : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                Chat
              </Link>
            )}
            {isAuthed && (
              <Link
                to="/friend-requests"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/friend-requests') 
                    ? 'text-primary-600 bg-primary-50' 
                    : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                Friends{reqCount>0 && <span className="ml-2 inline-flex items-center justify-center text-xs w-5 h-5 rounded-full bg-glow-violet text-white">{reqCount}</span>}
              </Link>
            )}
            {!isAuthed ? (
              <>
                <Link
                  to="/login"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/login') 
                      ? 'text-primary-600 bg-primary-50' 
                      : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                  }`}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/signup') 
                      ? 'text-primary-600 bg-primary-50' 
                      : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                  }`}
                >
                  Signup
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <img src={`https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(localStorage.getItem('user')||'user')}`} alt="avatar" className="w-8 h-8 rounded-full shadow-glow" />
                <button
                  onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login'); }}
                  className="px-3 py-2 rounded-xl text-sm font-medium transition-all bg-gradient-to-r from-glow-teal to-glow-violet text-white hover:shadow-glow"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
