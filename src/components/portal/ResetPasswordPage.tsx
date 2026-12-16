import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import igniteDragonEmblem from '../../assets/ignite-dragon-emblem.png';
import './Portal.css';

interface ResetPasswordPageProps {
  onNavigate: (hash: string) => void;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onNavigate }) => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured in this environment.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setUpdated(true);
  };

  return (
    <main className="portal-shell">
      <div className="portal-card">
        <a href="#/" className="portal-topbar-brand" aria-label="Return to IGNITE public site">
          <img src={igniteDragonEmblem} alt="" />
          <span>IGNITE SPORTS CLUB</span>
        </a>

        <span className="portal-kicker">ACCOUNT RECOVERY</span>
        <h1 className="portal-title">RESET PASSWORD</h1>

        {error && <div className="portal-alert portal-alert--error">{error}</div>}
        {updated ? (
          <>
            <div className="portal-alert">Your password has been updated.</div>
            <button
              type="button"
              className="sports-cut-button primary"
              onClick={() => onNavigate('#/login')}
            >
              Proceed to Sign In
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="portal-form">
            <div className="portal-field">
              <label htmlFor="reset-password">NEW PASSWORD</label>
              <input
                id="reset-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="portal-field">
              <label htmlFor="reset-confirm">CONFIRM PASSWORD</label>
              <input
                id="reset-confirm"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>

            <button type="submit" disabled={submitting} className="sports-cut-button primary">
              <KeyRound size={17} />
              <span>{submitting ? 'UPDATING...' : 'UPDATE PASSWORD'}</span>
            </button>
          </form>
        )}
      </div>
    </main>
  );
};
