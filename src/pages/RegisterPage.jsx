import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Mail, Lock, User, UserCheck, ArrowRight, Eye, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('consumer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(username, email, password, name, role);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-md p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl gradient-brand flex items-center justify-center shadow-lg shadow-brand-pink/30">
            <Flame className="w-8 h-8 text-white fill-white/20" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">Create Account</h2>
          <p className="text-xs text-slate-400">Join VibeStream & stream your favorite content</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Account Role Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Choose Account Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('consumer')}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                  role === 'consumer'
                    ? 'border-brand-pink bg-brand-pink/10 shadow-lg shadow-brand-pink/10 text-slate-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <Eye className={`w-5 h-5 ${role === 'consumer' ? 'text-brand-pink' : 'text-slate-500'}`} />
                  {role === 'consumer' && <span className="w-2 h-2 rounded-full bg-brand-pink"></span>}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-100">Consumer</div>
                  <div className="text-[10px] text-slate-400 leading-tight">Watch, rate, comment & share</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('creator')}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                  role === 'creator'
                    ? 'border-brand-purple bg-brand-purple/10 shadow-lg shadow-brand-purple/10 text-slate-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <Video className={`w-5 h-5 ${role === 'creator' ? 'text-brand-purple' : 'text-slate-500'}`} />
                  {role === 'creator' && <span className="w-2 h-2 rounded-full bg-brand-purple"></span>}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-100">Creator</div>
                  <div className="text-[10px] text-slate-400 leading-tight">Post videos & photos to cloud</div>
                </div>
              </button>
            </div>
          </div>
          {/* Username */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="vibemaster99"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-pink transition-all"
              />
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Full Name</label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Alex Rivera"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-pink transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="alex@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-pink transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-pink transition-all"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl gradient-brand text-white font-bold text-sm shadow-lg shadow-brand-pink/20 hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Creating account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand-pink hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
