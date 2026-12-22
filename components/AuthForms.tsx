import React, { useState } from 'react';
import { User } from '../types';
import { Mail, User as UserIcon, ArrowRight } from 'lucide-react';

interface AuthFormsProps {
  onLogin: (user: User) => void;
  onCancel: () => void;
}

// A profile on this device, not an account: there is no server to check a password, so none is asked for.
export const AuthForms: React.FC<AuthFormsProps> = ({ onLogin, onCancel }) => {
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    if (!name || !email) {
      setError('Enter your name and email address.');
      return;
    }
    onLogin({ name, email });
  };

  return (
    <div className="max-w-md mx-auto w-full bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      <div className="p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-900">
            Your Profile
          </h2>
          <p className="text-slate-500 mt-2">
            Reports are saved in this browser only, under your email. There is no password, so don’t use a shared computer for private reports.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="email"
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                placeholder="you@example.com"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          {error && (
            <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition font-medium flex items-center justify-center gap-2"
          >
            Save My Reports
            <ArrowRight size={18} />
          </button>
        </form>
      </div>
      <div className="bg-slate-50 p-4 text-center border-t border-slate-100">
        <button onClick={onCancel} className="text-slate-500 hover:text-slate-700 text-sm">
          Cancel and return to home
        </button>
      </div>
    </div>
  );
};