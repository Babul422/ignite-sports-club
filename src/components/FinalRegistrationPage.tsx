import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Trash2,
  Users,
} from 'lucide-react';
import { SPORTS_CATALOG, type SportId } from '../data/igniteData';
import { addRegistration } from '../utils/registrationStore';

interface FinalRegistrationPageProps {
  selectedSports: SportId[];
  onRemoveSport: (id: SportId) => void;
  onBackToSports: () => void;
  onViewSportDetails: (id: SportId) => void;
}

export const FinalRegistrationPage: React.FC<FinalRegistrationPageProps> = ({
  selectedSports,
  onRemoveSport,
  onBackToSports,
  onViewSportDetails,
}) => {
  const [athleteName, setAthleteName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [branch, setBranch] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const selectedDetails = selectedSports.map((id) => SPORTS_CATALOG[id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDetails.length === 0) return;
    const rec = await addRegistration({
      athleteName,
      email,
      phone,
      college,
      branch,
      sports: selectedSports,
    });
    setSubmittedId(rec.id);
  };

  return (
    <main className="ig-reg-page">
      <div className="ig-container">
        <button type="button" className="ig-back-link" onClick={onBackToSports}>
          <ArrowLeft size={16} />
          <span>Back to Sports Selection</span>
        </button>

        <div className="ig-sports-header__row">
          <div>
            <span className="ig-eyebrow">FINAL REGISTRATION • IGNITE INVITATIONAL 2026</span>
            <h1 className="ig-sports-header__title">REVIEW &amp; REGISTER</h1>
          </div>
          <p className="ig-sports-header__sub">
            Review your selected sports, check schedules and venues, and complete your
            registration below.
          </p>
        </div>

        {selectedDetails.length === 0 ? (
          <div className="ig-empty-state">
            <h2>NO SPORTS SELECTED YET</h2>
            <p>
              Select Basketball, Badminton, Chess, or any combination to review your
              schedule and complete registration.
            </p>
            <button
              type="button"
              className="ig-btn ig-btn--primary"
              onClick={onBackToSports}
            >
              <span>Choose Sports</span>
              <ArrowUpRight size={18} />
            </button>
          </div>
        ) : (
          <div className="ig-reg-layout">
            {/* Left: Selected Sports & Full Details */}
            <div className="ig-reg-list">
              <div className="ig-reg-list__head">
                <span className="ig-eyebrow">
                  SELECTED DISCIPLINES ({selectedDetails.length})
                </span>
              </div>

              {selectedDetails.map((sport) => (
                <article key={sport.id} className="ig-reg-card">
                  <div className="ig-reg-card__media">
                    <img src={sport.image} alt={sport.name} />
                  </div>

                  <div className="ig-reg-card__body">
                    <div className="ig-reg-card__top">
                      <div>
                        <span className="ig-eyebrow">
                          {sport.number} • {sport.category}
                        </span>
                        <h2>{sport.name}</h2>
                      </div>
                      <button
                        type="button"
                        className="ig-remove-btn"
                        onClick={() => onRemoveSport(sport.id)}
                        aria-label={`Remove ${sport.name}`}
                      >
                        <Trash2 size={16} />
                        <span>Remove</span>
                      </button>
                    </div>

                    <p className="ig-reg-card__desc">{sport.shortDescription}</p>

                    <div className="ig-reg-card__facts">
                      <span>
                        <Calendar size={14} /> {sport.dateRange}
                      </span>
                      <span>
                        <MapPin size={14} /> {sport.venue}
                      </span>
                      <span>
                        <Users size={14} /> {sport.teamSize}
                      </span>
                    </div>

                    <div className="ig-reg-card__footer">
                      <span className="ig-reg-fee">Entry: {sport.entryFee}</span>
                      <div className="ig-reg-card__actions">
                        <button
                          type="button"
                          className="ig-details-btn"
                          onClick={() => onViewSportDetails(sport.id)}
                        >
                          <span>Full Rules</span>
                          <ArrowUpRight size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Right: Athlete Summary & Confirmation */}
            <aside className="ig-reg-aside">
              <div className="ig-aside-card">
                <span className="ig-eyebrow">ATHLETE DETAILS</span>
                <h3>COMPLETE ENTRY</h3>

                {submittedId ? (
                  <div className="ig-reg-success">
                    <CheckCircle2 size={28} className="ig-reg-success__icon" />
                    <h4>REGISTRATION CONFIRMED</h4>
                    <p>
                      Entry ID: <strong>{submittedId}</strong>
                    </p>
                    <button
                      type="button"
                      className="ig-btn ig-btn--ghost ig-btn--full"
                      onClick={() => setSubmittedId(null)}
                    >
                      Register Another Entry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="ig-reg-form">
                    <label>
                      <span>Full Name</span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Aarav Sharma"
                        value={athleteName}
                        onChange={(e) => setAthleteName(e.target.value)}
                      />
                    </label>
                    <label>
                      <span>Email Address</span>
                      <input
                        type="email"
                        required
                        placeholder="you@college.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </label>
                    <label>
                      <span>Phone Number</span>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </label>
                    <label>
                      <span>College / Club</span>
                      <input
                        type="text"
                        required
                        placeholder="Institution or Club Name"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                      />
                    </label>
                    <label>
                      <span>Branch</span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CSE, ECE, Mechanical"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                      />
                    </label>

                    <button type="submit" className="ig-btn ig-btn--primary ig-btn--full">
                      <span>Submit Registration ({selectedDetails.length})</span>
                      <ArrowUpRight size={18} />
                    </button>
                  </form>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};
