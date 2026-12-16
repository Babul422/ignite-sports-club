import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Check, LogOut, X } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { supabase } from '../../lib/supabase';
import {
  canReviewApplications,
  EXECUTIVE_ROLES,
  isPresident,
  ROLE_LABELS,
  type ClubRole,
  type Department,
  type MembershipApplication,
  type MembershipStatus,
  type UserProfile,
} from '../../types/portal';
import igniteDragonEmblem from '../../assets/ignite-dragon-emblem.png';
import './Portal.css';

interface AdminMembershipReviewPageProps {
  onNavigate: (hash: string) => void;
}

export const AdminMembershipReviewPage: React.FC<AdminMembershipReviewPageProps> = ({
  onNavigate,
}) => {
  const { profile, signOut } = useAuth();
  const [applications, setApplications] = useState<MembershipApplication[]>([]);
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDeptByApp, setSelectedDeptByApp] = useState<Record<string, string>>({});
  const [selectedRoleByApp, setSelectedRoleByApp] = useState<Record<string, ClubRole>>({});
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loadingData, setLoadingData] = useState(true);

  const canReview = canReviewApplications(profile);
  const president = isPresident(profile);

  const fetchAll = useCallback(async () => {
    if (!supabase) {
      return { apps: [], profiles: [], depts: [], error: '' };
    }
    const [appsRes, profilesRes, deptRes] = await Promise.all([
      supabase
        .from('membership_applications')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('departments').select('*').order('name'),
    ]);
    return {
      apps: (appsRes.data as MembershipApplication[] | null) ?? [],
      profiles: (profilesRes.data as UserProfile[] | null) ?? [],
      depts: (deptRes.data as Department[] | null) ?? [],
      error: appsRes.error?.message ?? '',
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    const res = await fetchAll();
    if (res.error) setErrorMessage(res.error);
    setApplications(res.apps);
    setMembers(res.profiles);
    setDepartments(res.depts);
    setLoadingData(false);
  }, [fetchAll]);

  useEffect(() => {
    let active = true;
    void fetchAll().then((res) => {
      if (!active) return;
      if (res.error) setErrorMessage(res.error);
      setApplications(res.apps);
      setMembers(res.profiles);
      setDepartments(res.depts);
      setLoadingData(false);
    });
    return () => {
      active = false;
    };
  }, [fetchAll]);

  const handleApprove = async (app: MembershipApplication) => {
    if (!supabase || !canReview) return;
    setErrorMessage('');
    setStatusMessage('');

    const assignedRole: ClubRole = president
      ? selectedRoleByApp[app.id] ?? 'department_member'
      : 'department_member';
    const assignedDept = selectedDeptByApp[app.id] ?? app.preferred_department_id ?? null;

    const { error } = await supabase.rpc('approve_membership_application', {
      p_application_id: app.id,
      p_department_id: assignedDept,
      p_role: assignedRole,
      p_notes: null,
    });

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setStatusMessage(`Approved ${app.full_name} as ${ROLE_LABELS[assignedRole]}.`);
    await loadData();
  };

  const handleReject = async (app: MembershipApplication) => {
    if (!supabase || !canReview) return;
    setErrorMessage('');
    setStatusMessage('');

    const { error } = await supabase.rpc('reject_membership_application', {
      p_application_id: app.id,
      p_notes: null,
    });

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setStatusMessage(`Rejected application for ${app.full_name}.`);
    await loadData();
  };

  const handleUpdateMember = async (
    member: UserProfile,
    nextRole: ClubRole,
    nextStatus: MembershipStatus
  ) => {
    if (!supabase || !canReview) return;
    setErrorMessage('');
    setStatusMessage('');

    const { error } = await supabase.rpc('update_member_role_and_status', {
      p_user_id: member.id,
      p_role: president ? nextRole : member.role,
      p_status: nextStatus,
      p_department_id: member.department_id,
    });

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setStatusMessage(`Updated ${member.full_name} (${nextStatus}).`);
    await loadData();
  };

  if (!profile) return null;

  return (
    <main className="portal-shell portal-shell--top">
      <div className="portal-topbar">
        <a href="#/" className="portal-topbar-brand" aria-label="Return to IGNITE public site">
          <img src={igniteDragonEmblem} alt="" />
          <span>IGNITE ADMIN REVIEW</span>
        </a>

        <div className="portal-topbar-actions">
          <span className="portal-badge">
            {ROLE_LABELS[profile.role]} {!canReview ? '• READ-ONLY' : ''}
          </span>
          <button
            type="button"
            className="sports-cut-button secondary portal-btn-sm"
            onClick={() => onNavigate('#/portal')}
          >
            <ArrowLeft size={14} />
            <span>Member Dashboard</span>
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
      </div>

      <div className="portal-dashboard-grid">
        <section className="portal-panel portal-panel--full">
          <span className="portal-kicker">MEMBERSHIP APPLICATIONS</span>
          <h1 className="portal-title">APPLICATIONS REVIEW</h1>
          <p className="portal-subtitle">
            {canReview
              ? president
                ? 'President access: view, approve, reject applications, and assign executive or department roles.'
                : 'Vice President access: view, approve (as Department Member), and reject applications.'
              : 'Read-only access: Tech Head and Management Head may view submitted applications.'}
          </p>

          {errorMessage && <div className="portal-alert portal-alert--error">{errorMessage}</div>}
          {statusMessage && <div className="portal-alert">{statusMessage}</div>}

          {loadingData ? (
            <p className="portal-subtitle">Loading applications...</p>
          ) : applications.length === 0 ? (
            <p className="portal-subtitle">No membership applications submitted yet.</p>
          ) : (
            <div className="portal-table-wrap">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>APPLICANT</th>
                    <th>STUDENT ID</th>
                    <th>SPORT</th>
                    <th>STATUS</th>
                    {canReview && <th>ASSIGNMENT &amp; ACTION</th>}
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <strong>{app.full_name}</strong>
                        <div className="portal-subtitle" style={{ fontSize: '0.8rem' }}>
                          {app.email}
                        </div>
                      </td>
                      <td>{app.student_id}</td>
                      <td>{app.primary_sport.toUpperCase()}</td>
                      <td>
                        <span className={`portal-badge portal-badge--${app.status}`}>
                          {app.status}
                        </span>
                      </td>
                      {canReview && (
                        <td>
                          {app.status === 'pending' ? (
                            <div className="portal-inline-actions">
                              <select
                                aria-label={`Department for ${app.full_name}`}
                                value={selectedDeptByApp[app.id] ?? app.preferred_department_id ?? ''}
                                onChange={(e) =>
                                  setSelectedDeptByApp((prev) => ({
                                    ...prev,
                                    [app.id]: e.target.value,
                                  }))
                                }
                              >
                                <option value="">No department</option>
                                {departments.map((d) => (
                                  <option key={d.id} value={d.id}>
                                    {d.name}
                                  </option>
                                ))}
                              </select>

                              {president && (
                                <select
                                  aria-label={`Role for ${app.full_name}`}
                                  value={selectedRoleByApp[app.id] ?? 'department_member'}
                                  onChange={(e) =>
                                    setSelectedRoleByApp((prev) => ({
                                      ...prev,
                                      [app.id]: e.target.value as ClubRole,
                                    }))
                                  }
                                >
                                  <option value="department_member">Department Member</option>
                                  {EXECUTIVE_ROLES.map((r) => (
                                    <option key={r} value={r}>
                                      {ROLE_LABELS[r]}
                                    </option>
                                  ))}
                                </select>
                              )}

                              <button
                                type="button"
                                className="sports-cut-button primary portal-btn-sm"
                                onClick={() => void handleApprove(app)}
                              >
                                <Check size={14} />
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                className="sports-cut-button secondary portal-btn-sm"
                                onClick={() => void handleReject(app)}
                              >
                                <X size={14} />
                                <span>Reject</span>
                              </button>
                            </div>
                          ) : (
                            <span className="portal-subtitle">Reviewed</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {canReview && (
          <section className="portal-panel portal-panel--full">
            <span className="portal-kicker">MEMBER DIRECTORY</span>
            <h2 className="portal-title" style={{ fontSize: '1.35rem' }}>
              ROLES &amp; MEMBERSHIP STATUS
            </h2>
            <div className="portal-table-wrap">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>MEMBER</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                    <th>MANAGE</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.full_name}</strong>
                        <div className="portal-subtitle" style={{ fontSize: '0.8rem' }}>
                          {m.email}
                        </div>
                      </td>
                      <td>{ROLE_LABELS[m.role]}</td>
                      <td>
                        <span className={`portal-badge portal-badge--${m.membership_status}`}>
                          {m.membership_status}
                        </span>
                      </td>
                      <td>
                        {m.role === 'president' ? (
                          <span className="portal-subtitle">Protected</span>
                        ) : (
                          <div className="portal-inline-actions">
                            {president && (
                              <select
                                aria-label={`Change role for ${m.full_name}`}
                                value={m.role}
                                onChange={(e) =>
                                  void handleUpdateMember(
                                    m,
                                    e.target.value as ClubRole,
                                    m.membership_status
                                  )
                                }
                              >
                                <option value="department_member">Department Member</option>
                                {EXECUTIVE_ROLES.map((r) => (
                                  <option key={r} value={r}>
                                    {ROLE_LABELS[r]}
                                  </option>
                                ))}
                              </select>
                            )}
                            {m.membership_status === 'approved' ? (
                              <button
                                type="button"
                                className="sports-cut-button secondary portal-btn-sm"
                                onClick={() => void handleUpdateMember(m, m.role, 'suspended')}
                              >
                                Suspend
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="sports-cut-button primary portal-btn-sm"
                                onClick={() => void handleUpdateMember(m, m.role, 'approved')}
                              >
                                Approve
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
