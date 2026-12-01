import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, Lock, RefreshCw, Search, Trash2 } from 'lucide-react';
import { SPORTS_CATALOG, type SportId } from '../data/igniteData';
import {
  deleteRegistration,
  exportRegistrationsCsv,
  getRegistrations,
  subscribeRegistrations,
  type RegistrationRecord,
} from '../utils/registrationStore';

interface AdminPanelPageProps {
  onBackHome: () => void;
}

const ADMIN_PASSCODE = 'ignite2026';

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({ onBackHome }) => {
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [records, setRecords] = useState<RegistrationRecord[]>([]);
  const [sportFilter, setSportFilter] = useState<'all' | SportId>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    void getRegistrations().then(setRecords);
    return subscribeRegistrations((updated) => setRecords(updated));
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === ADMIN_PASSCODE) {
      setUnlocked(true);
      setError('');
    } else {
      setError('Incorrect passcode. Default: ignite2026');
    }
  };

  const filtered = records.filter((r) => {
    const matchesSport = sportFilter === 'all' || r.sports.includes(sportFilter);
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.athleteName.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.college.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q);
    return matchesSport && matchesQuery;
  });

  const countBySport = (id: SportId) => records.filter((r) => r.sports.includes(id)).length;

  return (
    <main className="ig-admin-page">
      <div className="ig-container">
        <button type="button" className="ig-back-link" onClick={onBackHome}>
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </button>

        {!unlocked ? (
          <div className="ig-admin-gate">
            <Lock size={28} className="ig-admin-gate__icon" />
            <span className="ig-eyebrow">ORGANIZER ACCESS</span>
            <h1>ADMIN PANEL</h1>
            <p>Enter the organizer passcode to view live auto-synced registrations.</p>
            <form onSubmit={handleUnlock} className="ig-admin-gate__form">
              <input
                type="password"
                placeholder="Enter passcode (ignite2026)"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                required
              />
              {error && <span className="ig-admin-error">{error}</span>}
              <button type="submit" className="ig-btn ig-btn--primary ig-btn--full">
                Unlock Dashboard
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="ig-sports-header__row">
              <div>
                <span className="ig-eyebrow">AUTO-SYNC ACTIVE • ORGANIZER DASHBOARD</span>
                <h1 className="ig-sports-header__title">REGISTRATIONS</h1>
              </div>

              <div className="ig-admin-actions">
                <button
                  type="button"
                  className="ig-btn ig-btn--ghost"
                  onClick={() => void getRegistrations().then(setRecords)}
                >
                  <RefreshCw size={16} />
                  <span>Sync Now</span>
                </button>
                <button
                  type="button"
                  className="ig-btn ig-btn--primary"
                  onClick={() => exportRegistrationsCsv(filtered)}
                  disabled={filtered.length === 0}
                >
                  <Download size={16} />
                  <span>Export CSV ({filtered.length})</span>
                </button>
              </div>
            </div>

            <div className="ig-admin-stats">
              <div className="ig-admin-stat">
                <span>TOTAL ENTRIES</span>
                <strong>{records.length}</strong>
              </div>
              <div className="ig-admin-stat">
                <span>BASKETBALL</span>
                <strong>{countBySport('basketball')}</strong>
              </div>
              <div className="ig-admin-stat">
                <span>BADMINTON</span>
                <strong>{countBySport('badminton')}</strong>
              </div>
              <div className="ig-admin-stat">
                <span>CHESS</span>
                <strong>{countBySport('chess')}</strong>
              </div>
            </div>

            <div className="ig-admin-toolbar">
              <div className="ig-schedule-filters">
                {(['all', 'basketball', 'badminton', 'chess'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`ig-filter-btn ${sportFilter === f ? 'is-active' : ''}`}
                    onClick={() => setSportFilter(f)}
                  >
                    {f === 'all' ? 'All Sports' : SPORTS_CATALOG[f].name}
                  </button>
                ))}
              </div>

              <div className="ig-admin-search">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search name, email, college, ID..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="ig-empty-state">
                <h2>NO REGISTRATIONS FOUND</h2>
                <p>
                  New entries submitted on the website will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="ig-admin-table-wrap">
                <table className="ig-admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Athlete</th>
                      <th>Contact</th>
                      <th>College / Club</th>
                      <th>Selected Sports</th>
                      <th>Submitted</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((rec) => (
                      <tr key={rec.id}>
                        <td className="ig-admin-id">{rec.id}</td>
                        <td>
                          <strong>{rec.athleteName}</strong>
                        </td>
                        <td>
                          <div>{rec.email}</div>
                          <div className="ig-admin-muted">{rec.phone}</div>
                        </td>
                        <td>
                          <div>{rec.college}</div>
                          {rec.branch && <div className="ig-admin-muted">{rec.branch}</div>}
                        </td>
                        <td>
                          <div className="ig-admin-badges">
                            {rec.sports.map((s) => (
                              <span key={s} className="ig-admin-badge">
                                {SPORTS_CATALOG[s].name}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="ig-admin-muted">
                          {new Date(rec.createdAt).toLocaleString()}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="ig-remove-btn"
                            onClick={() => {
                              void deleteRegistration(rec.id).then(() =>
                                getRegistrations().then(setRecords)
                              );
                            }}
                            aria-label={`Delete ${rec.athleteName}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
};
