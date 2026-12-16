import React, { useState } from 'react';
import { ArrowLeft, LogIn } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import igniteDragonEmblem from '../../assets/ignite-dragon-emblem.png';
import './Portal.css';

interface LoginPageProps {
  onNavigate: (hash: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured in this environment.');
      return;
    }

    setSubmitting(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    if (data.user && !data.user.email_confirmed_at) {
      onNavigate('#/status');
      return;
    }

    onNavigate('#/portal');
  };

  return (
    <main className="portal-shell">
      <div className="portal-card">
        <a href="#/" className="portal-topbar-brand" aria-label="Return to IGNITE public site">
          <img src={igniteDragonEmblem} alt="" />
          <span>IGNITE SPORTS CLUB</span>
        </a>

        <span className="portal-kicker">INTERNAL ACCESS</span>
        <h1 className="portal-title">MEMBER LOGIN</h1>
        <p className="portal-subtitle">
          Sign in with your verified IGNITE member account to access your portal or review your application status.
        </p>

        {error && <div className="portal-alert portal-alert--error">{error}</div>}

        <form onSubmit={handleSubmit} className="portal-form">
          <div className="portal-field">
            <label htmlFor="login-email">CAMPUS EMAIL</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="portal-field">
            <label htmlFor="login-password">PASSWORD</label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="sports-cut-button primary"
          >
            <LogIn size={17} />
            <span>{submitting ? 'SIGNING IN...' : 'SIGN IN'}</span>
          </button>
        </form>

        <div className="portal-links-row">
          <a href="#/register" className="portal-link">
            Apply for Membership
          </a>
          <a href="#/forgot-password" className="portal-link">
            Forgot Password?
          </a>
        </div>

        <a href="#/" className="sports-cut-button secondary">
          <ArrowLeft size={16} />
          <span>Back to Public Site</span>
        </a>
      </div>
    </main>
  );
};
