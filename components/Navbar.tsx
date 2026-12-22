import React from 'react';
import { LogOut } from 'lucide-react';
import { User, ViewType } from '../types';

interface NavbarProps {
  user: User | null;
  view: ViewType;
  onNavigate: (view: ViewType) => void;
  onSignOut: () => void;
  onOpenHowItWorks: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, view, onNavigate, onSignOut, onOpenHowItWorks }) => (
  <header className="bar">
    <nav className="container bar__in" aria-label="Main">
      <button type="button" className="wordmark" onClick={() => onNavigate('home')} aria-label="AutoSpector AI, home">
        AutoSpector AI
      </button>
      <div className="bar__links">
        <button type="button" className="link" onClick={onOpenHowItWorks}>How it works</button>
        <button type="button" className="link" onClick={() => onNavigate('history')} aria-current={view === 'history' ? 'page' : undefined}>History</button>
        {user ? (
          <div className="who">
            <span title={user.name}>{user.name}</span>
            <button type="button" className="btn btn--icon" onClick={onSignOut} aria-label="Sign out" title="Sign out">
              <LogOut size={18} aria-hidden />
            </button>
          </div>
        ) : (
          <button type="button" className="btn" onClick={() => onNavigate('login')}>Sign in</button>
        )}
      </div>
    </nav>
  </header>
);
