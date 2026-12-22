import React, { useState } from 'react';
import { User } from '../types';

interface AuthFormsProps {
  onLogin: (user: User) => void;
  onCancel: () => void;
}

// A profile on this device, not an account: there is no server to check a password, so none is asked for.
export const AuthForms: React.FC<AuthFormsProps> = ({ onLogin, onCancel }) => {
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const bad = !name ? 'name' : !/^\S+@\S+$/.test(email) ? 'email' : null;
    if (bad) {
      setError(bad === 'name' ? 'Enter your name.' : 'Enter an email address, such as name@example.com.');
      (e.currentTarget.elements.namedItem(bad) as HTMLInputElement).focus();
      return;
    }
    onLogin({ name, email });
  };

  const field = (key: 'name' | 'email', label: string, type: string) => (
    <div className="field">
      <label htmlFor={key}>{label}</label>
      <input
        id={key}
        name={key}
        type={type}
        autoComplete={key}
        aria-required
        aria-invalid={Boolean(error) && (key === 'name' ? !formData.name.trim() : Boolean(formData.name.trim()))}
        aria-describedby="profile-help"
        value={formData[key]}
        onChange={(e) => { setFormData({ ...formData, [key]: e.target.value }); setError(''); }}
      />
    </div>
  );

  return (
    <div className="profile">
      <h1>Your profile</h1>
      <p>Sign in to save your vehicle inspection reports.</p>
      <p className="muted">Reports are saved in this browser only, under your email. There is no password, so anyone using this browser can open them.</p>
      <form onSubmit={handleSubmit} noValidate>
        {field('name', 'Full name', 'text')}
        {field('email', 'Email address', 'email')}
        <p id="profile-help" className="help" aria-live="polite">{error}</p>
        <div className="actions">
          <button type="submit" className="btn btn--primary">Sign in</button>
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
};
