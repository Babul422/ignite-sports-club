import React, { useEffect } from 'react';

interface AdminPanelPageProps {
  onBackHome: () => void;
}

/**
 * Legacy /admin entry point. Replaced by Supabase Auth + RLS-protected #/portal/admin.
 */
export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({ onBackHome }) => {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.location.hash = '#/portal/admin';
    }
  }, []);

  return (
    <main className="portal-shell">
      <div className="portal-card">
        <span className="portal-kicker">REDIRECTING</span>
        <h1 className="portal-title">ADMIN PORTAL MOVED</h1>
        <p className="portal-subtitle">
          Organizer access now requires verified Supabase authentication.
        </p>
        <button type="button" className="sports-cut-button secondary" onClick={onBackHome}>
          Return to Public Site
        </button>
      </div>
    </main>
  );
};
