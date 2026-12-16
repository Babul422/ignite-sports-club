import React, { useEffect, useState } from 'react';
import { LogOut, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { supabase } from '../../lib/supabase';
import type { MembershipApplication } from '../../types/portal';
import igniteDragonEmblem from '../../assets/ignite-dragon-emblem.png';
import './Portal.css';

interface ApplicationStatusPageProps {
  onNavigate: (hash: string) => void;
}

export const ApplicationStatusPage: React.FC<ApplicationStatusPageProps> = ({ onNavigate }) => {
  const { user, profile, isEmailVerified, loading, refreshProfile, signOut } = useAuth();
  const [application, setApplication] = useState<MembershipApplication | null>(null);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      onNavigate('#/login');
      return;
    }
    if (!loading && user && isEmailVerified && profile?.membership_status === 'approved') {
      onNavigate('#/portal');
    }
  }, [isEmailVerified, loading, onNavigate, profile, user]);

  useEffect(() => {
    if (!supabase || !user) return;
    void supabase
      .from('membership_applications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setApplication(data as MembershipApplication);
      });
  }, [user]);

  const handleResendVerification = async () => {
    if (!supabase || !user?.email) return;
    setResending(true);
    setNotice('');
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: user.email,
      options: { emailRedirectTo: `${window.location.origin}/#/status` },
    });
    setResending(false);
    setNotice(error ? error.message : 'Verification email resent. Please check your inbox.');
  };

  const status = profile?.membership_status ?? 'pending';

  return (
    <main className="portal-shell">
      <div className="portal-card">
        <a href="#/" className="portal-topbar-brand" aria-label="Return to IGNITE public site">
          <img src={igniteDragonEmblem} alt="" />
          <span>IGNITE SPORTS CLUB</span>
        </a>

        <div className="portal-list-item-head">
          <span className="portal-kicker">MEMBERSHIP STATUS</span>
          <span className={`portal-badge portal-badge--${status}`}>{status}</span>
        </div>

        {!isEmailVerified ? (
          <>
            <h1 className="portal-title">VERIFY YOUR EMAIL</h1>
            <p className="portal-subtitle">
              Your account (<strong>{user?.email}</strong>) must be verified before your application can be reviewed or internal access granted.
            </p>
            {notice && <div className="portal-alert">{notice}</div>}
            <button
              type="button"
              disabled={resending}
              className="sports-cut-button primary"
              onClick={handleResendVerification}
            >
              <span>{resending ? 'SENDING...' : 'RESEND VERIFICATION EMAIL'}</span>
            </button>
          </>
        ) : status === 'rejected' ? (
          <>
            <h1 className="portal-title">APPLICATION NOT APPROVED</h1>
            <p className="portal-subtitle">
              Your membership application has been reviewed and was not approved. Internal portal access is restricted.
            </p>
            {application?.review_notes && (
              <div className="portal-alert">Reviewer note: {application.review_notes}</div>
            )}
          </>
        ) : status === 'suspended' ? (
          <>
            <h1 className="portal-title">MEMBERSHIP SUSPENDED</h1>
            <p className="portal-subtitle">
              Your membership is currently suspended. Please contact club leadership for assistance.
            </p>
          </>
        ) : (
          <>
            <h1 className="portal-title">APPLICATION PENDING REVIEW</h1>
            <p className="portal-subtitle">
              Your email is verified and your account is awaiting administrator approval from the President or Vice President.
            </p>
            {application && (
              <div className="portal-list-item">
                <strong>Sport: {application.primary_sport.toUpperCase()}</strong>
                <span className="portal-subtitle">Student ID: {application.student_id}</span>
              </div>
            )}
          </>
        )}

        <div className="portal-inline-actions">
          <button
            type="button"
            className="sports-cut-button secondary portal-btn-sm"
            onClick={() => void refreshProfile()}
          >
            <RefreshCw size={14} />
            <span>Refresh Status</span>
          </button>
          <button
            type="button"
            className="sports-cut-button secondary portal-btn-sm"
            onClick={() => void signOut().then(() => onNavigate('#/login'))}
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>

        <a href="#/" className="portal-link">
          Return to Public Site
        </a>
      </div>
    </main>
  );
};
