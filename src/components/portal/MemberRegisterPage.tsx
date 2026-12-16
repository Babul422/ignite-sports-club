import React, { useEffect, useState } from 'react';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { Department } from '../../types/portal';
import igniteDragonEmblem from '../../assets/ignite-dragon-emblem.png';
import './Portal.css';

interface MemberRegisterPageProps {
  onNavigate: (hash: string) => void;
}

export const MemberRegisterPage: React.FC<MemberRegisterPageProps> = ({ onNavigate }) => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [primarySport, setPrimarySport] = useState('football');
  const [experienceLevel, setExperienceLevel] = useState('competitive');
  const [preferredDepartmentId, setPreferredDepartmentId] = useState('');
  const [statement, setStatement] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    void supabase
      .from('departments')
      .select('id, slug, name, description')
      .order('name')
      .then(({ data }) => {
        if (data) setDepartments(data as Department[]);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured in this environment.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    const redirectTo = `${window.location.origin}/#/status`;
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    if (signUpError) {
      setSubmitting(false);
      setError(signUpError.message);
      return;
    }

    if (data.user && data.session) {
      await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          student_id: studentId.trim(),
          primary_sport: primarySport,
        })
        .eq('id', data.user.id);

      const { error: appError } = await supabase.from('membership_applications').insert({
        user_id: data.user.id,
        full_name: fullName.trim(),
        email: email.trim(),
        student_id: studentId.trim(),
        primary_sport: primarySport,
        experience_level: experienceLevel,
        preferred_department_id: preferredDepartmentId || null,
        statement: statement.trim() || null,
        status: 'pending',
      });

      if (appError) {
        setSubmitting(false);
        setError(appError.message);
        return;
      }
      setSubmitting(false);
      onNavigate('#/status');
      return;
    }

    setSubmitting(false);
    setSuccessMessage(
      'Account created with pending status. Please check your email to verify your address, then sign in to complete or track your application.'
    );
  };

  return (
    <main className="portal-shell">
      <div className="portal-card">
        <a href="#/" className="portal-topbar-brand" aria-label="Return to IGNITE public site">
          <img src={igniteDragonEmblem} alt="" />
          <span>IGNITE SPORTS CLUB</span>
        </a>

        <span className="portal-kicker">MEMBERSHIP APPLICATION</span>
        <h1 className="portal-title">APPLY FOR MEMBERSHIP</h1>
        <p className="portal-subtitle">
          New registrations start with <strong>pending</strong> status and require email verification plus administrator approval.
        </p>

        {error && <div className="portal-alert portal-alert--error">{error}</div>}
        {successMessage && <div className="portal-alert">{successMessage}</div>}

        <form onSubmit={handleSubmit} className="portal-form">
          <div className="portal-field">
            <label htmlFor="reg-name">FULL NAME</label>
            <input
              id="reg-name"
              type="text"
              required
              placeholder="Your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="portal-grid-2">
            <div className="portal-field">
              <label htmlFor="reg-student-id">STUDENT ID</label>
              <input
                id="reg-student-id"
                type="text"
                required
                placeholder="e.g. ISC-2026-001"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              />
            </div>

            <div className="portal-field">
              <label htmlFor="reg-email">CAMPUS EMAIL</label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="portal-field">
            <label htmlFor="reg-password">PASSWORD (MIN 8 CHARACTERS)</label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="portal-grid-2">
            <div className="portal-field">
              <label htmlFor="reg-sport">PRIMARY SPORT</label>
              <select
                id="reg-sport"
                value={primarySport}
                onChange={(e) => setPrimarySport(e.target.value)}
              >
                <option value="football">Football</option>
                <option value="cricket">Cricket</option>
                <option value="basketball">Basketball</option>
                <option value="badminton">Badminton</option>
                <option value="volleyball">Volleyball</option>
                <option value="chess">Chess</option>
                <option value="kabaddi">Kabaddi</option>
              </select>
            </div>

            <div className="portal-field">
              <label htmlFor="reg-level">EXPERIENCE LEVEL</label>
              <select
                id="reg-level"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
              >
                <option value="recreational">Recreational</option>
                <option value="competitive">Competitive</option>
                <option value="varsity">Varsity Candidate</option>
              </select>
            </div>
          </div>

          {departments.length > 0 && (
            <div className="portal-field">
              <label htmlFor="reg-dept">PREFERRED DEPARTMENT (OPTIONAL)</label>
              <select
                id="reg-dept"
                value={preferredDepartmentId}
                onChange={(e) => setPreferredDepartmentId(e.target.value)}
              >
                <option value="">No preference</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="portal-field">
            <label htmlFor="reg-statement">ATHLETIC / CLUB NOTE (OPTIONAL)</label>
            <textarea
              id="reg-statement"
              rows={3}
              placeholder="Briefly share your athletic or club interests"
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="sports-cut-button primary">
            <UserPlus size={17} />
            <span>{submitting ? 'SUBMITTING...' : 'SUBMIT APPLICATION'}</span>
          </button>
        </form>

        <div className="portal-links-row">
          <a href="#/login" className="portal-link">
            Already a member? Sign in
          </a>
          <a href="#/" className="portal-link">
            <ArrowLeft size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> Public Site
          </a>
        </div>
      </div>
    </main>
  );
};
