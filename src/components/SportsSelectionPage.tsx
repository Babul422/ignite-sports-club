import React from 'react';
import { ArrowLeft, ArrowUpRight, Check, Plus } from 'lucide-react';
import { SPORTS_LIST, type SportId } from '../data/igniteData';

interface SportsSelectionPageProps {
  selectedSports: SportId[];
  onToggleSport: (id: SportId) => void;
  onViewSportDetails: (id: SportId) => void;
  onProceedToRegister: () => void;
  onBackHome: () => void;
}

export const SportsSelectionPage: React.FC<SportsSelectionPageProps> = ({
  selectedSports,
  onToggleSport,
  onViewSportDetails,
  onProceedToRegister,
  onBackHome,
}) => {
  return (
    <main className="ig-sports-page">
      <div className="ig-container">
        <div className="ig-sports-header">
          <button type="button" className="ig-back-link" onClick={onBackHome}>
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </button>

          <div className="ig-sports-header__row">
            <div>
              <span className="ig-eyebrow">IGNITE INVITATIONAL 2026 • SELECT DISCIPLINES</span>
              <h1 className="ig-sports-header__title">CHOOSE YOUR ARENA</h1>
            </div>
            <p className="ig-sports-header__sub">
              Select one or multiple sports below, then view full rules and complete your
              Google Form registration for each selected discipline.
            </p>
          </div>
        </div>

        <div className="ig-sports-grid">
          {SPORTS_LIST.map((sport) => {
            const isSelected = selectedSports.includes(sport.id);
            return (
              <article
                key={sport.id}
                className={`ig-sport-panel ${isSelected ? 'is-selected' : ''}`}
              >
                <div
                  className="ig-sport-panel__media"
                  onClick={() => onViewSportDetails(sport.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onViewSportDetails(sport.id);
                    }
                  }}
                  aria-label={`View ${sport.name} details`}
                >
                  <img src={sport.image} alt={sport.name} />
                  <div className="ig-sport-panel__scrim" />
                  <span className="ig-sport-panel__num">{sport.number}</span>
                  {isSelected && (
                    <span className="ig-sport-panel__selected-pill">
                      <Check size={14} /> SELECTED
                    </span>
                  )}
                </div>

                <div className="ig-sport-panel__body">
                  <div className="ig-sport-panel__meta">
                    <span>{sport.category}</span>
                  </div>
                  <h2 className="ig-sport-panel__title">{sport.name}</h2>
                  <p className="ig-sport-panel__desc">{sport.shortDescription}</p>

                  <div className="ig-sport-panel__actions">
                    <button
                      type="button"
                      className={`ig-select-btn ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => onToggleSport(sport.id)}
                      aria-pressed={isSelected}
                    >
                      {isSelected ? (
                        <>
                          <Check size={16} />
                          <span>Selected</span>
                        </>
                      ) : (
                        <>
                          <Plus size={16} />
                          <span>Select Sport</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="ig-details-btn"
                      onClick={() => onViewSportDetails(sport.id)}
                    >
                      <span>View Details</span>
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {selectedSports.length > 0 && (
          <div className="ig-selection-bar" role="region" aria-label="Selected sports summary">
            <div className="ig-selection-bar__info">
              <span className="ig-eyebrow">SELECTED ({selectedSports.length})</span>
              <div className="ig-selection-bar__tags">
                {selectedSports.map((id) => {
                  const sport = SPORTS_LIST.find((s) => s.id === id);
                  if (!sport) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      className="ig-selection-tag"
                      onClick={() => onViewSportDetails(id)}
                    >
                      <span>{sport.number}</span> {sport.name}
                      <ArrowUpRight size={14} />
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className="ig-btn ig-btn--primary"
              onClick={onProceedToRegister}
            >
              <span>Final Registration ({selectedSports.length})</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        )}
      </div>
    </main>
  );
};
