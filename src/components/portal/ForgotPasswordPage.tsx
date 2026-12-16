import React, { useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import igniteDragonEmblem from '../../assets/ignite-dragon-emblem.png';
import './Portal.css';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured in this environment.');
      return;
    }

    setSubmitting(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/#/reset-password`,
    });
    setSubmitting(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSent(true);
  };

  return (
    <main className="portal-shell">
      <div className="portal-card">
        <a href="#/" className="portal-topbar-brand" aria-label="Return to IGNITE public site">
          <img src={igniteDragonEmblem} alt="" />
          <span>IGNITE SPORTS CLUB</span>
        </a>

        <span className="portal-kicker">ACCOUNT RECOVERY</span>
        <h1 className="portal-title">FORGOT PASSWORD</h1>
        <p className="portal-subtitle">
          Enter your campus email address to receive a secure password reset link.
        </p>

        {error && <div className="portal-alert portal-alert--error">{error}</div>}
        {sent && (
          <div className="portal-alert">
            If an account exists for <strong>{email}</strong>, a password reset link has been sent.
          </div>
        )}

        <form onSubmit={handleSubmit} className="portal-form">
          <div className="portal-field">
            <label htmlFor="forgot-email">CAMPUS EMAIL</label>
            <input
              id="forgot-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="sports-cut-button primary">
            <Mail size={17} />
            <span>{submitting ? 'SENDING...' : 'SEND RESET LINK'}</span>
          </button>
        </form>

        <div className="portal-links-row">
          <a href="#/login" className="portal-link">
            Back to Sign In
          </a>
          <a href="#/" className="portal-link">
            <ArrowLeft size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> Public Site
          </a>
        </div>
      </div>
    </main>
  );
};
