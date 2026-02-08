import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', currentLocation: '', previousLocation: '', favoriteSport: '' });
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { token, user } = await authService.register(form);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      toast.success('Account created');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-[#0b1220] to-[#0f172a]">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md p-8 rounded-2xl bg-white/10 border border-white/10 backdrop-blur">
        <h2 className="text-2xl font-semibold mb-6 text-white">Create account</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <input name="name" className="w-full rounded-xl px-3 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-glow-blueviolet" placeholder="Name" value={form.name} onChange={onChange} required />
          <input type="email" name="email" className="w-full rounded-xl px-3 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-glow-blueviolet" placeholder="Email" value={form.email} onChange={onChange} required />
          <input type="password" name="password" className="w-full rounded-xl px-3 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-glow-blueviolet" placeholder="Password" value={form.password} onChange={onChange} required />
          <input name="currentLocation" className="w-full rounded-xl px-3 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-glow-blueviolet" placeholder="Current City" value={form.currentLocation} onChange={onChange} />
          <input name="previousLocation" className="w-full rounded-xl px-3 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-glow-blueviolet" placeholder="Previous City" value={form.previousLocation} onChange={onChange} />
          <input name="favoriteSport" className="w-full rounded-xl px-3 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-glow-blueviolet" placeholder="Favorite Sport" value={form.favoriteSport} onChange={onChange} />
          <button type="submit" disabled={loading} className="w-full py-2 rounded-xl bg-gradient-to-r from-glow-teal to-glow-violet text-white hover:shadow-glow disabled:opacity-60">
            {loading ? 'Creating...' : 'Sign up'}
          </button>
        </form>
        <p className="text-sm mt-4 text-gray-300">Already have an account? <Link className="text-glow-violet" to="/login">Login</Link></p>
      </motion.div>
    </div>
  );
};

export default Signup;


