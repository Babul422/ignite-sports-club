import React, { useEffect, useState } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { supabase } from '../../lib/supabase';
import {
  canViewApplications,
  ROLE_LABELS,
  type Department,
  type PortalAnnouncement,
  type PortalTask,
  type TaskStatus,
} from '../../types/portal';
import igniteDragonEmblem from '../../assets/ignite-dragon-emblem.png';
import './Portal.css';

interface MemberDashboardPageProps {
  onNavigate: (hash: string) => void;
}

export const MemberDashboardPage: React.FC<MemberDashboardPageProps> = ({ onNavigate }) => {
  const { profile, signOut } = useAuth();
  const [announcements, setAnnouncements] = useState<PortalAnnouncement[]>([]);
  const [tasks, setTasks] = useState<PortalTask[]>([]);
  const [department, setDepartment] = useState<Department | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!supabase || !profile) return;
    let active = true;

    const load = async () => {
      setLoadingData(true);
      const [annRes, taskRes, deptRes] = await Promise.all([
        supabase!
          .from('announcements')
          .select('*')
          .order('pinned', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(10),
        supabase!
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
        profile.department_id
          ? supabase!.from('departments').select('*').eq('id', profile.department_id).maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      if (!active) return;
      if (annRes.data) setAnnouncements(annRes.data as PortalAnnouncement[]);
      if (taskRes.data) setTasks(taskRes.data as PortalTask[]);
      if (deptRes.data) setDepartment(deptRes.data as Department);
      setLoadingData(false);
    };

    void load();
    return () => {
      active = false;
    };
  }, [profile]);

  const handleTaskStatusChange = async (taskId: string, nextStatus: TaskStatus) => {
    if (!supabase) return;
    const { error } = await supabase.from('tasks').update({ status: nextStatus }).eq('id', taskId);
    if (!error) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t)));
    }
  };

  if (!profile) return null;

  const showAdminLink = canViewApplications(profile);

  return (
    <main className="portal-shell portal-shell--top">
      <div className="portal-topbar">
        <a href="#/" className="portal-topbar-brand" aria-label="Return to IGNITE public site">
          <img src={igniteDragonEmblem} alt="" />
          <span>IGNITE MEMBER PORTAL</span>
        </a>

        <div className="portal-topbar-actions">
          <span className="portal-badge portal-badge--approved">{ROLE_LABELS[profile.role]}</span>
          {showAdminLink && (
            <button
              type="button"
              className="sports-cut-button primary portal-btn-sm"
              onClick={() => onNavigate('#/portal/admin')}
            >
              <ShieldCheck size={15} />
              <span>Membership Review</span>
            </button>
          )}
          <button
            type="button"
            className="sports-cut-button secondary portal-btn-sm"
            onClick={() => void signOut().then(() => onNavigate('#/login'))}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="portal-dashboard-grid">
        <section className="portal-panel portal-panel--full">
          <span className="portal-kicker">MEMBER OVERVIEW</span>
          <h1 className="portal-title">WELCOME, {profile.full_name}</h1>
          <p className="portal-subtitle">
            Role: <strong>{ROLE_LABELS[profile.role]}</strong>
            {department ? ` • Department: ${department.name}` : ''}
            {profile.primary_sport ? ` • Primary Sport: ${profile.primary_sport.toUpperCase()}` : ''}
          </p>
        </section>

        <section className="portal-panel">
          <span className="portal-kicker">CLUB ANNOUNCEMENTS</span>
          <h2 className="portal-title" style={{ fontSize: '1.25rem' }}>
            INTERNAL UPDATES
          </h2>
          {loadingData ? (
            <p className="portal-subtitle">Loading announcements...</p>
          ) : announcements.length === 0 ? (
            <p className="portal-subtitle">No announcements posted yet.</p>
          ) : (
            <div className="portal-list">
              {announcements.map((a) => (
                <article key={a.id} className="portal-list-item">
                  <div className="portal-list-item-head">
                    <strong>{a.title}</strong>
                    {a.pinned && <span className="portal-badge">PINNED</span>}
                  </div>
                  <p className="portal-subtitle">{a.body}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="portal-panel">
          <span className="portal-kicker">DEPARTMENT TASKS</span>
          <h2 className="portal-title" style={{ fontSize: '1.25rem' }}>
            ACTIVE ASSIGNMENTS
          </h2>
          {loadingData ? (
            <p className="portal-subtitle">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="portal-subtitle">No tasks assigned to your department yet.</p>
          ) : (
            <div className="portal-list">
              {tasks.map((t) => (
                <article key={t.id} className="portal-list-item">
                  <div className="portal-list-item-head">
                    <strong>{t.title}</strong>
                    <select
                      aria-label={`Status for ${t.title}`}
                      value={t.status}
                      onChange={(e) => void handleTaskStatusChange(t.id, e.target.value as TaskStatus)}
                      style={{
                        background: '#121110',
                        color: '#EDE3DA',
                        border: '1px solid rgba(197, 121, 75, 0.35)',
                        padding: '4px 8px',
                        fontSize: '0.78rem',
                      }}
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                  {t.description && <p className="portal-subtitle">{t.description}</p>}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
