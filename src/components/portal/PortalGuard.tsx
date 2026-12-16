import React, { useEffect } from 'react';
import { useAuth } from '../../context/useAuth';
import { canViewApplications } from '../../types/portal';

interface PortalGuardProps {
  requireAdminViewer?: boolean;
  onNavigate: (hash: string) => void;
  children: React.ReactNode;
}

export const PortalGuard: React.FC<PortalGuardProps> = ({
  requireAdminViewer = false,
  onNavigate,
  children,
}) => {
  const { configured, loading, user, profile, isEmailVerified } = useAuth();

  const shouldRedirectLogin = configured && !loading && !user;
  const shouldRedirectStatus =
    configured &&
    !loading &&
    Boolean(user) &&
    (!isEmailVerified || !profile || profile.membership_status !== 'approved');
  const shouldRedirectPortal =
    configured &&
    !loading &&
    Boolean(user) &&
    isEmailVerified &&
    profile?.membership_status === 'approved' &&
    requireAdminViewer &&
    !canViewApplications(profile);

  useEffect(() => {
    if (shouldRedirectLogin) {
      onNavigate('#/login');
    } else if (shouldRedirectStatus) {
      onNavigate('#/status');
    } else if (shouldRedirectPortal) {
      onNavigate('#/portal');
    }
  }, [onNavigate, shouldRedirectLogin, shouldRedirectPortal, shouldRedirectStatus]);

  if (!configured) {
    return (
      <main className="portal-shell">
        <div className="portal-card">
          <span className="portal-kicker">CONFIGURATION REQUIRED</span>
          <h1 className="portal-title">SUPABASE NOT CONFIGURED</h1>
          <p className="portal-subtitle">
            Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in{' '}
            <code>.env.local</code> to enable the IGNITE Member Portal.
          </p>
          <a href="#/" className="sports-cut-button secondary">
            Return to Public Site
          </a>
        </div>
      </main>
    );
  }

  if (loading || shouldRedirectLogin || shouldRedirectStatus || shouldRedirectPortal) {
    return (
      <main className="portal-shell">
        <div className="portal-card">
          <span className="portal-kicker">IGNITE PORTAL</span>
          <p className="portal-subtitle">Verifying access permissions...</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
};
