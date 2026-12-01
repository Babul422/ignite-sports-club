import React, { useRef, useState } from 'react';
import { ArrowRight, ArrowLeft, ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import { UPCOMING_EVENT, PREVIOUS_EVENTS } from '../data/igniteData';
import { downloadIcs } from '../utils/calendarExport';
import igniteLogo from '../assets/ignite-logo.jpg';
import { MembersSection } from './MembersSection';

const FACILITIES = [
  { name: 'OLYMPIC-STANDARD TURF ARENA', tag: 'Football Venue', detail: 'FIFA-certified floodlit pitch' },
  { name: 'VARSITY CRICKET OVAL', tag: 'Cricket Venue', detail: 'Turf wickets & 6 practice nets' },
  { name: 'INDOOR HARDWOOD ARENA', tag: 'Basketball Venue', detail: 'Regulation 5v5 maple court' },
  { name: 'RACQUET SPORTS PAVILION', tag: 'Badminton Venue', detail: '6 Yonex synthetic mats' },
];

const SCHEDULE_ROWS = [
  { id: 'football', sport: 'FOOTBALL', group: 'mwf', days: 'Mon, Wed, Fri', hours: '17:00 – 19:30', location: 'Main Turf Arena (Pitch 1)' },
  { id: 'cricket', sport: 'CRICKET', group: 'tts', days: 'Tue, Thu, Sat', hours: '16:30 – 19:00', location: 'East Cricket Ground' },
  { id: 'basketball', sport: 'BASKETBALL', group: 'mwf', days: 'Mon, Wed, Sat', hours: '18:00 – 20:30', location: 'Indoor Complex (Court A)' },
  { id: 'badminton', sport: 'BADMINTON', group: 'tts', days: 'Tue, Thu, Sun', hours: '17:00 – 19:30', location: 'Racquet Center (Courts 1–6)' },
];

interface HomePageProps {
  onExploreSports: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onExploreSports }) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [scheduleFilter, setScheduleFilter] = useState<'all' | 'mwf' | 'tts'>('all');

  const filteredSchedule =
    scheduleFilter === 'all'
      ? SCHEDULE_ROWS
      : SCHEDULE_ROWS.filter((r) => r.group === scheduleFilter);

  const scrollCarousel = (direction: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.78, 560);
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <main className="ig-home">
      {/* Editorial Hero */}
      <section className="ig-hero ig-hero--centered">
        <div className="ig-hero__media">
          <img
            src={igniteLogo}
            alt=""
            aria-hidden="true"
            className="ig-hero__revolving-logo"
          />
          <div className="ig-hero__hud-ring" aria-hidden="true">
            <span className="ig-hud-tick ig-hud-tick--top" />
            <span className="ig-hud-tick ig-hud-tick--right" />
            <span className="ig-hud-tick ig-hud-tick--bottom" />
            <span className="ig-hud-tick ig-hud-tick--left" />
          </div>
          <div className="ig-hero__scrim" />
        </div>

        <div className="ig-container ig-hero__content ig-hero__content--centered">
          <span className="ig-hero__pill">
            <span className="ig-dot" aria-hidden="true" />
            IGNITE SPORTS CLUB • EST. 2026
          </span>

          <h1 className="ig-hero__title ig-hero__title--italic">
            MORE THAN
            <br />
            <span className="ig-gradient-text">A GAME</span>
          </h1>

          <p className="ig-hero__tagline">PLAY. COMPETE. GROW. TOGETHER.</p>

          <div className="ig-hero__actions ig-hero__actions--centered">
            <button type="button" className="ig-btn ig-btn--primary" onClick={onExploreSports}>
              <span>Explore Events</span>
              <ArrowRight size={18} />
            </button>
            <a href="#events" className="ig-btn ig-btn--ghost">
              Join Us
            </a>
          </div>
        </div>
      </section>

      {/* Events: Upcoming & Past Nearby Each Other */}
      <section id="events" className="ig-section ig-events">
        <div className="ig-container">
          <div className="ig-events-split">
            {/* Left: Upcoming Event (Single Main Feature) */}
            <div className="ig-events-col">
              <div className="ig-section__header ig-section__header--compact">
                <div>
                  <span className="ig-eyebrow">01 / UPCOMING EVENTS</span>
                  <h2 className="ig-section__title">NEXT ON THE CALENDAR</h2>
                </div>
              </div>

              <article
                className="ig-feature-event"
                onClick={onExploreSports}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onExploreSports();
                  }
                }}
                aria-label={`${UPCOMING_EVENT.title} — ${UPCOMING_EVENT.ctaLabel}`}
              >
                <div className="ig-feature-event__media">
                  <img
                    src={UPCOMING_EVENT.image}
                    alt={UPCOMING_EVENT.title}
                    className="ig-feature-event__img"
                  />
                  <div className="ig-feature-event__scrim" />
                </div>

                <div className="ig-feature-event__content">
                  <div className="ig-feature-event__top">
                    <span className="ig-status-pill">{UPCOMING_EVENT.status}</span>
                    <div className="ig-feature-event__facts">
                      <span>
                        <Calendar size={14} /> {UPCOMING_EVENT.date}
                      </span>
                      <span>
                        <MapPin size={14} /> {UPCOMING_EVENT.location}
                      </span>
                    </div>
                  </div>

                  <div className="ig-feature-event__bottom">
                    <div>
                      <p className="ig-feature-event__subtitle">{UPCOMING_EVENT.subtitle}</p>
                      <h3 className="ig-feature-event__title">{UPCOMING_EVENT.title}</h3>
                      <p className="ig-feature-event__desc">{UPCOMING_EVENT.description}</p>
                    </div>

                    <span className="ig-btn ig-btn--primary ig-feature-event__cta">
                      <span>{UPCOMING_EVENT.ctaLabel}</span>
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                </div>
              </article>
            </div>

            {/* Right: Past Events (Horizontal Showcase) */}
            <div className="ig-events-col ig-events-col--past">
              <div className="ig-section__header ig-section__header--compact">
                <div>
                  <span className="ig-eyebrow">02 / PAST EVENTS</span>
                  <h2 className="ig-section__title">ARCHIVE</h2>
                </div>

                <div className="ig-carousel-controls" aria-label="Previous events navigation">
                  <button
                    type="button"
                    className="ig-arrow-btn"
                    onClick={() => scrollCarousel('prev')}
                    aria-label="Scroll previous events left"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="ig-arrow-btn"
                    onClick={() => scrollCarousel('next')}
                    aria-label="Scroll previous events right"
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>

              <div className="ig-carousel-wrap">
                <div ref={carouselRef} className="ig-carousel ig-carousel--compact no-scrollbar">
                  {PREVIOUS_EVENTS.map((event) => (
                    <article key={event.id} className="ig-prev-card ig-prev-card--compact">
                      <div className="ig-prev-card__media">
                        <img src={event.image} alt={event.title} loading="lazy" />
                        <div className="ig-prev-card__scrim" />
                      </div>
                      <div className="ig-prev-card__body">
                        <div className="ig-prev-card__meta">
                          <span>{event.date}</span>
                          <span>{event.category}</span>
                        </div>
                        <h3 className="ig-prev-card__title">{event.title}</h3>
                        <p className="ig-prev-card__sub">
                          {event.location} • {event.highlight}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Campus Sports Facilities */}
      <section id="facilities" className="ig-section">
        <div className="ig-container">
          <div className="ig-section__header">
            <div>
              <span className="ig-eyebrow">03 / INFRASTRUCTURE</span>
              <h2 className="ig-section__title">CAMPUS SPORTS FACILITIES</h2>
            </div>
          </div>
          <div className="ig-facilities-grid">
            {FACILITIES.map((f) => (
              <div key={f.name} className="ig-facility-card">
                <span className="ig-eyebrow">{f.tag}</span>
                <h3>{f.name}</h3>
                <p>{f.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Weekly Schedule */}
      <section id="schedule" className="ig-section">
        <div className="ig-container">
          <div className="ig-section__header">
            <div>
              <span className="ig-eyebrow">04 / TRAINING TIMETABLE</span>
              <h2 className="ig-section__title">WEEKLY SCHEDULE</h2>
            </div>
            <div className="ig-schedule-filters">
              {(['all', 'mwf', 'tts'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`ig-filter-btn ${scheduleFilter === f ? 'is-active' : ''}`}
                  onClick={() => setScheduleFilter(f)}
                >
                  {f === 'all' ? 'All Schedules' : f === 'mwf' ? 'Mon/Wed/Fri' : 'Tue/Thu/Sat'}
                </button>
              ))}
            </div>
          </div>

          <div className="ig-schedule-table">
            {filteredSchedule.map((row) => (
              <div key={row.id} className="ig-schedule-row">
                <strong>{row.sport}</strong>
                <span>{row.days}</span>
                <span>{row.hours}</span>
                <span>{row.location}</span>
                <div className="ig-schedule-row__actions">
                  <button type="button" className="ig-details-btn" onClick={onExploreSports}>
                    Join Tryout
                  </button>
                  <button
                    type="button"
                    className="ig-arrow-btn"
                    onClick={() =>
                      downloadIcs({
                        id: row.id,
                        name: `IGNITE — ${row.sport}`,
                        schedule: `${row.days} • ${row.hours}`,
                        facility: row.location,
                      })
                    }
                    aria-label={`Add ${row.sport} training schedule to calendar`}
                  >
                    <Calendar size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="ig-section ig-about">
        <div className="ig-container ig-about__grid">
          <div className="ig-about__left">
            <span className="ig-eyebrow">03 / ABOUT IGNITE</span>
            <h2 className="ig-section__title">
              DISCIPLINE OVER NOISE.
            </h2>
          </div>

          <div className="ig-about__right">
            <p className="ig-about__lead">
              We run high-standard collegiate tournaments across Basketball, Badminton, and Chess—combining
              certified officiating, regulation venues, and a culture built around respect for the game.
            </p>
            <div className="ig-about__stats">
              <div className="ig-stat">
                <span className="ig-stat__num">03</span>
                <span className="ig-stat__label">Core Disciplines</span>
              </div>
              <div className="ig-stat">
                <span className="ig-stat__num">420+</span>
                <span className="ig-stat__label">Active Athletes</span>
              </div>
              <div className="ig-stat">
                <span className="ig-stat__num">100%</span>
                <span className="ig-stat__label">Regulation Play</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Club Members */}
      <MembersSection />

      {/* Contact & Footer */}
      <footer id="contact" className="ig-footer">
        <div className="ig-container ig-footer__inner">
          <div className="ig-footer__brand">
            <span className="ig-nav__wordmark">IGNITE CLUB</span>
            <p>
              Ignite Athletic Complex • Main Campus Arena.
              <br />
              Built for competitive student-athletes.
            </p>
          </div>

          <div className="ig-footer__cols">
            <div>
              <h4>DISCIPLINES</h4>
              <button type="button" onClick={onExploreSports}>
                Basketball
              </button>
              <button type="button" onClick={onExploreSports}>
                Badminton
              </button>
              <button type="button" onClick={onExploreSports}>
                Chess
              </button>
            </div>
            <div>
              <h4>CONTACT</h4>
              <a href="mailto:hello@igniteclub.org">hello@igniteclub.org</a>
              <span>Mon–Sat • 08:00 – 21:00</span>
            </div>
          </div>
        </div>

        <div className="ig-container ig-footer__bottom">
          <span>© 2026 IGNITE SPORTS CLUB. ALL RIGHTS RESERVED. MORE THAN A GAME. WE ARE A TEAM.</span>
          <span>EST. 2026</span>
        </div>
      </footer>
    </main>
  );
};
