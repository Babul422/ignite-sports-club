import React from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  MapPin,
  Plus,
  Users,
} from 'lucide-react';
import { type SportDetail, type SportId } from '../data/igniteData';
import { downloadIcs } from '../utils/calendarExport';

interface SportDetailPageProps {
  sport: SportDetail;
  isSelected: boolean;
  onToggleSelect: (id: SportId) => void;
  onBackToSports: () => void;
}

export const SportDetailPage: React.FC<SportDetailPageProps> = ({
  sport,
  isSelected,
  onToggleSelect,
  onBackToSports,
}) => {
  const handleAddToCalendar = () => {
    downloadIcs({
      id: sport.id,
      name: `IGNITE 2026 — ${sport.name}`,
      schedule: sport.schedule,
      facility: sport.venue,
    });
  };

  return (
    <main className="ig-detail-page">
      {/* Image-Led Hero */}
      <section className="ig-detail-hero">
        <div className="ig-detail-hero__media">
          <img src={sport.heroImage} alt={sport.name} />
          <div className="ig-detail-hero__scrim" />
        </div>

        <div className="ig-container ig-detail-hero__content">
          <button type="button" className="ig-back-link" onClick={onBackToSports}>
            <ArrowLeft size={16} />
            <span>All Sports</span>
          </button>

          <div className="ig-detail-hero__bottom">
            <div>
              <div className="ig-detail-hero__meta">
                <span className="ig-eyebrow">{sport.number} / {sport.category}</span>
                <span className="ig-status-pill">{sport.status}</span>
              </div>
              <h1 className="ig-detail-hero__title">{sport.name}</h1>
              <p className="ig-detail-hero__tagline">{sport.tagline}</p>
            </div>

            <div className="ig-detail-hero__actions">
              <button
                type="button"
                className={`ig-select-btn ig-select-btn--lg ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onToggleSelect(sport.id)}
                aria-pressed={isSelected}
              >
                {isSelected ? (
                  <>
                    <Check size={18} />
                    <span>Selected for Registration</span>
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    <span>Select {sport.name}</span>
                  </>
                )}
              </button>

              <a
                href={sport.googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ig-btn ig-btn--primary"
              >
                <span>Register via Google Form</span>
                <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Event Information Strip */}
      <section className="ig-detail-facts">
        <div className="ig-container ig-facts-grid">
          <div className="ig-fact">
            <span className="ig-fact__label">
              <Calendar size={14} /> DATES
            </span>
            <span className="ig-fact__value">{sport.dateRange}</span>
          </div>
          <div className="ig-fact">
            <span className="ig-fact__label">
              <Clock size={14} /> SCHEDULE
            </span>
            <span className="ig-fact__value">{sport.schedule}</span>
          </div>
          <div className="ig-fact">
            <span className="ig-fact__label">
              <MapPin size={14} /> VENUE
            </span>
            <span className="ig-fact__value">{sport.venue}</span>
          </div>
          <div className="ig-fact">
            <span className="ig-fact__label">
              <Users size={14} /> SQUAD / ENTRY
            </span>
            <span className="ig-fact__value">{sport.teamSize}</span>
          </div>
        </div>
      </section>

      {/* Editorial Content Sections */}
      <section className="ig-section ig-detail-body">
        <div className="ig-container ig-detail-layout">
          <div className="ig-detail-main">
            <div className="ig-detail-block">
              <span className="ig-eyebrow">01 / INTRODUCTION</span>
              <h2>ABOUT THE TOURNAMENT</h2>
              <p className="ig-detail-intro">{sport.introduction}</p>
            </div>

            <div className="ig-detail-block">
              <span className="ig-eyebrow">02 / RULES &amp; REGULATIONS</span>
              <h2>OFFICIAL COMPETITION RULES</h2>
              <ul className="ig-detail-list">
                {sport.rules.map((rule, idx) => (
                  <li key={idx}>
                    <span className="ig-list-num">0{idx + 1}</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ig-detail-block">
              <span className="ig-eyebrow">03 / ELIGIBILITY</span>
              <h2>WHO CAN COMPETE</h2>
              <ul className="ig-detail-list">
                {sport.eligibility.map((item, idx) => (
                  <li key={idx}>
                    <span className="ig-list-num">0{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ig-detail-block">
              <span className="ig-eyebrow">04 / IMPORTANT INSTRUCTIONS</span>
              <h2>CHECK-IN &amp; GEAR</h2>
              <ul className="ig-detail-list">
                {sport.instructions.map((inst, idx) => (
                  <li key={idx}>
                    <span className="ig-list-num">0{idx + 1}</span>
                    <span>{inst}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="ig-detail-aside">
            <div className="ig-aside-card">
              <span className="ig-eyebrow">REGISTRATION</span>
              <h3>{sport.name} ENTRY</h3>
              <div className="ig-aside-rows">
                <div>
                  <span>Format</span>
                  <strong>{sport.format}</strong>
                </div>
                <div>
                  <span>Entry Fee</span>
                  <strong>{sport.entryFee}</strong>
                </div>
                <div>
                  <span>Venue</span>
                  <strong>{sport.venue}</strong>
                </div>
              </div>

              <a
                href={sport.googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ig-btn ig-btn--primary ig-btn--full"
              >
                <span>Open Google Form</span>
                <ArrowUpRight size={18} />
              </a>

              <button
                type="button"
                className="ig-btn ig-btn--ghost ig-btn--full"
                onClick={handleAddToCalendar}
              >
                <Calendar size={16} />
                <span>Add to Calendar (.ics)</span>
              </button>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
};
