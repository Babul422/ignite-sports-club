import React, { Suspense, lazy, useCallback, useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CinematicLanding } from './components/intro/CinematicLanding';
import { SiteHeader } from './components/SiteHeader';
import { AuthProvider } from './context/AuthContext';
import { PortalGuard } from './components/portal/PortalGuard';
import { LoginPage } from './components/portal/LoginPage';
import { MemberRegisterPage } from './components/portal/MemberRegisterPage';
import { ForgotPasswordPage } from './components/portal/ForgotPasswordPage';
import { ResetPasswordPage } from './components/portal/ResetPasswordPage';
import { ApplicationStatusPage } from './components/portal/ApplicationStatusPage';
import { MemberDashboardPage } from './components/portal/MemberDashboardPage';
import { AdminMembershipReviewPage } from './components/portal/AdminMembershipReviewPage';
import type { DisciplineId } from './components/Disciplines3DStage';
import igniteLogo from './assets/ignite-logo.jpg';

const Disciplines3DStage = lazy(() => import('./components/Disciplines3DStage'));
import {
  Trophy,
  Users,
  Calendar,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Sparkles,
  Activity,
  Dumbbell,
  Target,
  Flame,
  Shield,
  Award,
  Mail,
  Share2,
  Globe,
} from 'lucide-react';
import './App.css';

interface SportCategory {
  id: DisciplineId;
  name: string;
  icon: typeof Trophy;
  tag: string;
  levels: string;
  summary: string;
  status: string;
}

interface AchievementItem {
  year: string;
  title: string;
  sport: string;
  result: string;
}

// Populated once official club records are confirmed by the President; hidden gracefully while empty.
const ACHIEVEMENTS_DATA: AchievementItem[] = [];

const SPORTS_DATA: SportCategory[] = [
  {
    id: 'football',
    name: 'FOOTBALL',
    icon: Trophy,
    tag: '11v11 FIELD DIVISION',
    levels: 'Recreational • Competitive • Varsity',
    summary: 'Team tactics, conditioning, and competitive match play.',
    status: 'ACTIVE',
  },
  {
    id: 'cricket',
    name: 'CRICKET',
    icon: Target,
    tag: 'CRICKET DIVISION',
    levels: 'Beginner • Club Division • Varsity XI',
    summary: 'Batting, bowling, and fielding sessions across formats.',
    status: 'ACTIVE',
  },
  {
    id: 'basketball',
    name: 'BASKETBALL',
    icon: Users,
    tag: '5v5 COURT DIVISION',
    levels: 'Open Scrimmages • Varsity',
    summary: 'Fast-paced full-court offense, defense, and team play.',
    status: 'ACTIVE',
  },
  {
    id: 'badminton',
    name: 'BADMINTON',
    icon: Calendar,
    tag: 'SINGLES & DOUBLES',
    levels: 'Social Play • Club • Varsity',
    summary: 'Footwork, net play, and singles or doubles competition.',
    status: 'ACTIVE',
  },
  {
    id: 'volleyball',
    name: 'VOLLEYBALL',
    icon: Activity,
    tag: '6v6 COURT DIVISION',
    levels: 'Open Play • Club • Varsity',
    summary: 'Serve-receive systems, net defense, and court rotation.',
    status: 'ACTIVE',
  },
  {
    id: 'chess',
    name: 'CHESS',
    icon: Shield,
    tag: 'STRATEGY & BOARD',
    levels: 'Rapid • Blitz • Classical',
    summary: 'Tactical calculation, endgame study, and tournament play.',
    status: 'ACTIVE',
  },
  {
    id: 'kabaddi',
    name: 'KABADDI',
    icon: Flame,
    tag: 'CONTACT TEAM DIVISION',
    levels: 'Open Conditioning • Varsity',
    summary: 'Agility, raiding footwork, and coordinated defensive holds.',
    status: 'ACTIVE',
  },
];

interface ScheduleItem {
  id: string;
  sport: string;
  days: string;
  hours: string;
  location: string;
  division: string;
}

// Hidden until official weekly schedule is confirmed by the President.
const VERIFIED_SCHEDULE: ScheduleItem[] = [];

const EVENTS_DATA = [
  {
    code: 'EVT-01',
    title: 'INTER-COLLEGIATE TURF CUP 2026',
    sport: 'Football • 11v11 Knockout',
    date: 'March 14 – 22, 2026',
    venue: 'Main Turf Arena',
    description:
      'Sixteen collegiate squads competing under floodlights for the annual Ignite Championship Shield.',
  },
  {
    code: 'EVT-02',
    title: 'IGNITE T20 FLOODLIGHT SERIES',
    sport: 'Cricket • League & Finals',
    date: 'April 04 – 18, 2026',
    venue: 'East Cricket Oval',
    description:
      'High-intensity evening T20 fixtures featuring varsity XI and campus division challengers.',
  },
  {
    code: 'EVT-03',
    title: 'HARDWOOD TIP-OFF CLASSIC',
    sport: 'Basketball • 5v5 Invitational',
    date: 'May 02 – 09, 2026',
    venue: 'Indoor Sports Complex',
    description:
      'Fast-break collegiate invitational tournament with men’s and women’s varsity brackets.',
  },
  {
    code: 'EVT-04',
    title: 'SHUTTLE MASTERS OPEN',
    sport: 'Badminton • Singles & Doubles',
    date: 'May 21 – 24, 2026',
    venue: 'Racquet Sports Pavilion',
    description:
      'Campus-wide ranked ladder finals across six international-standard synthetic courts.',
  },
];

const COMMUNITY_PILLARS = [
  {
    icon: Flame,
    title: 'VARSITY BROTHERHOOD',
    metric: '240+ Active Student Athletes',
    text: 'Built on mutual accountability, early-morning conditioning, and shared pride across every campus department.',
  },
  {
    icon: Users,
    title: 'OPEN CAMPUS SESSIONS',
    metric: '4 Weekly Recreational Nights',
    text: 'Beginners and seasoned competitors train side by side in welcoming, structured evening sessions.',
  },
  {
    icon: Shield,
    title: 'STRENGTH & CONDITIONING',
    metric: 'Certified Coaching Staff',
    text: 'Injury-prevention mobility, sprint mechanics, and recovery protocols tailored for collegiate schedules.',
  },
  {
    icon: Award,
    title: 'ANNUAL SPORTS GALA',
    metric: 'End-of-Season Honors',
    text: 'Celebrating MVPs, breakout rookies, and team spirit with the entire student body each spring.',
  },
];

const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'THE IRON COURTYARD',
    subtitle: 'Where every season begins at dusk',
    type: 'plate-hero',
  },
  {
    id: 'gal-2',
    title: 'STONE FORGE TRAINING HALL',
    subtitle: 'Pre-season conditioning & team briefings',
    type: 'quad-1',
  },
  {
    id: 'gal-3',
    title: 'TACTICAL STRATEGY PAVILION',
    subtitle: 'Match analysis & captain roundtables',
    type: 'quad-2',
  },
  {
    id: 'gal-4',
    title: 'ANVIL & ENDURANCE',
    subtitle: 'Forging resilience under pressure',
    type: 'quad-3',
  },
  {
    id: 'gal-5',
    title: 'TORII GATE FLOODLIGHTS',
    subtitle: 'Championship nights at Ignite Arena',
    type: 'quad-4',
  },
  {
    id: 'gal-6',
    title: 'THREE-QUARTER ARENA VIEW',
    subtitle: 'Architectural home of Ignite Sports Club',
    type: 'plate-s2',
  },
];

const PORTAL_HASHES = new Set([
  '#/login',
  '#/register',
  '#/forgot-password',
  '#/reset-password',
  '#/status',
  '#/portal',
  '#/portal/admin',
]);

function resolvePortalRoute(): string {
  if (typeof window === 'undefined') return '';
  if (window.location.pathname === '/admin' || window.location.hash === '#/admin') {
    window.location.hash = '#/portal/admin';
    return '#/portal/admin';
  }
  const h = window.location.hash.split('?')[0];
  return PORTAL_HASHES.has(h) ? h : '';
}

const PublicSite: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const disciplinesRef = useRef<HTMLElement>(null);
  const [activeSport, setActiveSport] = useState<DisciplineId>('football');
  const [stageVisible, setStageVisible] = useState(false);
  const [isNarrowMobile, setIsNarrowMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 639px)').matches;
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    studentId: '',
    sport: 'football',
    level: 'competitive',
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const handler = (e: MediaQueryListEvent) => setIsNarrowMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const el = disciplinesRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStageVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStageVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (!rootRef.current) return;

    const mm = gsap.matchMedia();

    // Natural unpinned scroll reveals (preserves natural reverse scrolling, no scroll trapping)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.section-header').forEach((header) => {
        gsap.from(header, {
          opacity: 0,
          y: 20,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: header, start: 'top 86%', once: true },
        });
      });

      const batchSelectors = [
        '.facility-card',
        '.event-ledger-row',
        '.community-card',
        '.org-hierarchy .leader-card',
        '.gallery-card',
      ];

      batchSelectors.forEach((selector) => {
        const targets = gsap.utils.toArray<HTMLElement>(selector, rootRef.current);
        if (!targets.length) return;
        gsap.set(targets, { opacity: 0, y: 22 });
        ScrollTrigger.batch(targets, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            });
          },
        });
      });

      const stageWrap = rootRef.current?.querySelector('.disciplines-split-stage');
      if (stageWrap) {
        gsap.from(stageWrap, {
          opacity: 0,
          y: 22,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: stageWrap, start: 'top 86%', once: true },
        });
      }

      const scheduleWrap = rootRef.current?.querySelector('.schedule-table-wrap');
      if (scheduleWrap) {
        gsap.from(scheduleWrap, {
          opacity: 0,
          y: 22,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: scheduleWrap, start: 'top 86%', once: true },
        });
      }

      const joinCard = rootRef.current?.querySelector('.inline-join-card');
      if (joinCard) {
        gsap.from(joinCard, {
          opacity: 0,
          y: 24,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: joinCard, start: 'top 86%', once: true },
        });
      }
    });

    ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name.trim() && formData.email.trim() && formData.studentId.trim()) {
      setFormSubmitted(true);
    }
  };

  const selectedSportObj =
    SPORTS_DATA.find((sport) => sport.id === activeSport) ?? SPORTS_DATA[0];

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % SPORTS_DATA.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + SPORTS_DATA.length) % SPORTS_DATA.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = SPORTS_DATA.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      const nextSport = SPORTS_DATA[nextIndex];
      setActiveSport(nextSport.id);
      document.getElementById(`tab-${nextSport.id}`)?.focus();
    }
  };

  return (
    <main ref={rootRef} className="sports-app-root single-page-experience">
      <SiteHeader />
      {/* 01 — CINEMATIC HERO & 02 — ABOUT IGNITE */}
      <CinematicLanding />

      {/* 03 — SPORTS DISCIPLINES (INTERACTIVE 3D STAGE + 2D SHOWCASE) */}
      <section id="disciplines" ref={disciplinesRef} className="arena-disciplines-section">
        <div className="section-header" data-reveal="up">
          <span className="section-kicker">03 — SPORTS DISCIPLINES</span>
          <h2 className="section-title">SEVEN PILLARS OF IGNITE</h2>
          <p className="section-subtitle">
            Football, Cricket, Basketball, Badminton, Volleyball, Chess, and Kabaddi — select a discipline to inspect its showcase.
          </p>
        </div>

        <div className="disciplines-split-stage">
          <div
            id="disciplines-stage-panel"
            role="tabpanel"
            aria-labelledby={`tab-${activeSport}`}
            className="disciplines-stage-panel"
          >
            {stageVisible && !isNarrowMobile ? (
              <Suspense
                fallback={
                  <div className="discipline-stage-fallback">
                    <span className="stage-fallback-kicker">{selectedSportObj.tag}</span>
                    <strong className="stage-fallback-title">{selectedSportObj.name}</strong>
                    <span className="stage-fallback-sub">INITIALIZING ARENA SHOWCASE...</span>
                  </div>
                }
              >
                <Disciplines3DStage
                  activeSport={activeSport}
                  sportLabel={selectedSportObj.name}
                  sportTag={selectedSportObj.tag}
                />
              </Suspense>
            ) : (
              <div
                className="discipline-stage-fallback"
                role="img"
                aria-label={`${selectedSportObj.name} — ${selectedSportObj.tag} showcase`}
              >
                <div className="stage-fallback-ring" aria-hidden="true" />
                <span className="stage-fallback-kicker">{selectedSportObj.tag}</span>
                <strong className="stage-fallback-title">{selectedSportObj.name}</strong>
                <span className="stage-fallback-sub">IGNITE OFFICIAL DISCIPLINE</span>
              </div>
            )}
          </div>

          <div className="disciplines-selector-rail" role="tablist" aria-label="Sports Disciplines">
            {SPORTS_DATA.map((sport, index) => {
              const IconComponent = sport.icon;
              const isSelected = sport.id === activeSport;
              const has3D =
                sport.id === 'football' ||
                sport.id === 'cricket' ||
                sport.id === 'basketball' ||
                sport.id === 'badminton';
              return (
                <button
                  key={sport.id}
                  id={`tab-${sport.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="disciplines-stage-panel"
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveSport(sport.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`discipline-item discipline-selector-card ${isSelected ? 'is-selected' : ''}`}
                >
                  <div className="disc-header-row">
                    <div className="disc-icon-badge">
                      <IconComponent size={20} className="disc-icon" />
                    </div>
                    <span className="disc-status-tag">
                      <span className="tag-pulsar" />
                      {sport.status}
                    </span>
                  </div>

                  <div className="disc-info">
                    <strong className="disc-name">{sport.name}</strong>
                    <span className="disc-category-tag">{sport.tag}</span>
                    <span className="disc-venue">{sport.summary}</span>
                  </div>

                  <div className="disc-specs-list">
                    <div className="disc-spec-row">
                      <Users size={14} />
                      <span>{sport.levels}</span>
                    </div>
                  </div>

                  <div className="disc-card-footer">
                    <span className="disc-select-prompt">
                      {isSelected
                        ? has3D && !isNarrowMobile
                          ? 'ACTIVE IN 3D'
                          : 'ACTIVE SHOWCASE'
                        : has3D && !isNarrowMobile
                        ? 'INSPECT 3D'
                        : 'VIEW DISCIPLINE'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 — SPORTS FACILITIES */}
      <section id="facilities" className="arena-facilities-section">
        <div className="section-header" data-reveal="up">
          <span className="section-kicker">04 — SPORTS FACILITIES</span>
          <h2 className="section-title">CAMPUS SPORTS FACILITIES</h2>
          <p className="section-subtitle">
            Tournament-ready arenas engineered to international collegiate performance benchmarks.
          </p>
        </div>

        <div className="facilities-grid">
          <article className="facility-card" data-reveal="up" data-delay="0">
            <div className="facility-icon-wrap">
              <Activity size={24} color="#EDE3DA" />
            </div>
            <h3>OLYMPIC-STANDARD TURF ARENA</h3>
            <p>Equipped with FIFA-certified artificial turf, floodlights, and spectator seating for 1,500.</p>
            <div className="facility-badge">FOOTBALL VENUE</div>
          </article>

          <article className="facility-card" data-reveal="up" data-delay="90">
            <div className="facility-icon-wrap">
              <Target size={24} color="#EDE3DA" />
            </div>
            <h3>VARSITY CRICKET OVAL</h3>
            <p>Natural grass wicket with 6 all-weather practice nets and automated bowling machines.</p>
            <div className="facility-badge">CRICKET VENUE</div>
          </article>

          <article className="facility-card" data-reveal="up" data-delay="180">
            <div className="facility-icon-wrap">
              <Dumbbell size={24} color="#EDE3DA" />
            </div>
            <h3>INDOOR HARDWOOD ARENA</h3>
            <p>Shock-absorbent maple flooring, digital shot clocks, and high-intensity LED sports lighting.</p>
            <div className="facility-badge">BASKETBALL VENUE</div>
          </article>

          <article className="facility-card" data-reveal="up" data-delay="270">
            <div className="facility-icon-wrap">
              <Sparkles size={24} color="#EDE3DA" />
            </div>
            <h3>RACQUET SPORTS PAVILION</h3>
            <p>6 international-standard court mats with non-slip coating and dedicated warm-up zones.</p>
            <div className="facility-badge">BADMINTON VENUE</div>
          </article>
        </div>
      </section>

      {/* 05 — EVENTS AND COMPETITIONS */}
      <section id="events" className="arena-events-section">
        <div className="section-header" data-reveal="up">
          <span className="section-kicker">05 — EVENTS &amp; COMPETITIONS</span>
          <h2 className="section-title">UPCOMING TOURNAMENTS</h2>
          <p className="section-subtitle">
            Flagship inter-collegiate championships and floodlight cup fixtures for the 2026 season.
          </p>
        </div>

        <div className="events-ledger">
          {EVENTS_DATA.map((evt) => (
            <article key={evt.code} className="event-ledger-row">
              <div className="event-ledger-meta">
                <span className="event-code">{evt.code}</span>
                <span className="event-date">{evt.date}</span>
              </div>
              <div className="event-ledger-main">
                <h3 className="event-title">{evt.title}</h3>
                <p className="event-sport">{evt.sport}</p>
                <p className="event-desc">{evt.description}</p>
              </div>
              <div className="event-venue-row event-ledger-venue">
                <MapPin size={15} />
                <span>{evt.venue}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ACHIEVEMENTS — Hidden gracefully until official honors are supplied by the President */}
      {ACHIEVEMENTS_DATA.length > 0 && (
        <section id="achievements" className="arena-achievements-section">
          <div className="section-header" data-reveal="up">
            <span className="section-kicker">HONORS &amp; RECORDS</span>
            <h2 className="section-title">CLUB ACHIEVEMENTS</h2>
          </div>
          <div className="achievements-ledger">
            {ACHIEVEMENTS_DATA.map((item) => (
              <div key={`${item.year}-${item.title}`} className="achievement-row">
                <span className="achievement-year">{item.year}</span>
                <strong className="achievement-title">{item.title}</strong>
                <span className="achievement-sport">{item.sport}</span>
                <span className="achievement-result">{item.result}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 06 — COMMUNITY */}
      <section id="community" className="arena-community-section">
        <div className="section-header" data-reveal="up">
          <span className="section-kicker">06 — COMMUNITY</span>
          <h2 className="section-title">CULTURE OF THE CLUB</h2>
          <p className="section-subtitle">
            More than a roster — a student-driven athletic culture forged through teamwork, discipline, and shared ambition.
          </p>
        </div>

        <div className="community-grid">
          {COMMUNITY_PILLARS.map((item, index) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="community-card"
                data-reveal="up"
                data-delay={String(index * 90)}
              >
                <div className="community-card-head">
                  <div className="facility-icon-wrap">
                    <Icon size={22} color="#EDE3DA" />
                  </div>
                  <span className="community-metric">{item.metric}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 07 — LEADERSHIP AND TEAM */}
      <section id="leadership" className="arena-leadership-section">
        <div className="section-header" data-reveal="up">
          <span className="section-kicker">07 — LEADERSHIP &amp; TEAM</span>
          <h2 className="section-title">ORGANISATIONAL HIERARCHY</h2>
          <p className="section-subtitle">
            The student executive council guiding Ignite Sports Club operations, finance, technology, outreach, and events.
          </p>
        </div>

        <div className="org-hierarchy">
          {/* Tier 1: President */}
          <div className="org-tier org-tier-top" data-reveal="up">
            <article className="leader-card leader-card-president">
              <span className="leader-tier-badge">EXECUTIVE LEAD</span>
              <h3 className="leader-role">PRESIDENT</h3>
              <p className="leader-name">Aarav Sharma</p>
              <p className="leader-bio">
                Overall club governance, varsity council representation, and inter-collegiate athletic strategy.
              </p>
            </article>
          </div>

          <div className="org-connector" aria-hidden="true" />

          {/* Tier 2: Vice President & Treasurer */}
          <div className="org-tier org-tier-mid" data-reveal="up" data-delay="100">
            <article className="leader-card">
              <span className="leader-tier-badge">EXECUTIVE CORE</span>
              <h3 className="leader-role">VICE PRESIDENT</h3>
              <p className="leader-name">Meera Nair</p>
              <p className="leader-bio">
                Squad coordination, tryout operations, and inter-departmental athletic scheduling.
              </p>
            </article>

            <article className="leader-card">
              <span className="leader-tier-badge">EXECUTIVE CORE</span>
              <h3 className="leader-role">TREASURER</h3>
              <p className="leader-name">Rohan Verma</p>
              <p className="leader-bio">
                Club budgeting, equipment procurement, tournament grants, and sponsorship allocation.
              </p>
            </article>
          </div>

          <div className="org-connector" aria-hidden="true" />

          {/* Tier 3: Department Heads */}
          <div className="org-tier org-tier-heads" data-reveal="up" data-delay="200">
            <article className="leader-card">
              <span className="leader-tier-badge">DEPARTMENT HEAD</span>
              <h3 className="leader-role">TECH HEAD</h3>
              <p className="leader-name">Kabir Mehta</p>
              <p className="leader-bio">
                Digital platform engineering, match telemetry systems, and tournament registration infrastructure.
              </p>
            </article>

            <article className="leader-card">
              <span className="leader-tier-badge">DEPARTMENT HEAD</span>
              <h3 className="leader-role">PR HEAD</h3>
              <p className="leader-name">Ananya Iyer</p>
              <p className="leader-bio">
                Campus media, matchday storytelling, alumni relations, and championship communications.
              </p>
            </article>

            <article className="leader-card">
              <span className="leader-tier-badge">DEPARTMENT HEAD</span>
              <h3 className="leader-role">MANAGEMENT HEAD</h3>
              <p className="leader-name">Vikram Joshi</p>
              <p className="leader-bio">
                Venue logistics, matchday hospitality, fixture marshalling, and facility readiness.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 08 — GALLERY */}
      <section id="gallery" className="arena-gallery-section">
        <div className="section-header" data-reveal="up">
          <span className="section-kicker">08 — GALLERY</span>
          <h2 className="section-title">ARENA ARCHIVES</h2>
          <p className="section-subtitle">
            Architectural glimpses and defining moments from the Ignite Sports Club grounds.
          </p>
        </div>

        <div className="gallery-grid">
          {GALLERY_ITEMS.map((item, index) => (
            <figure
              key={item.id}
              className="gallery-card"
              data-reveal="up"
              data-delay={String(index * 70)}
            >
              <div className={`gallery-media gallery-media-${item.type}`} />
              <figcaption className="gallery-caption">
                <strong>{item.title}</strong>
                <span>{item.subtitle}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 09 — WEEKLY SCHEDULE (Hidden gracefully until verified schedule data is available) */}
      {VERIFIED_SCHEDULE.length > 0 && (
        <section id="schedule" className="arena-schedule-section">
          <div className="section-header" data-reveal="up">
            <span className="section-kicker">09 — WEEKLY SCHEDULE</span>
            <h2 className="section-title">TRAINING TIMETABLE</h2>
            <p className="section-subtitle">
              Regular weekly practice windows across club disciplines.
            </p>
          </div>

          <div className="schedule-table-wrap" data-reveal="up" data-delay="100">
            <table className="schedule-table">
              <thead>
                <tr>
                  <th>SPORT</th>
                  <th>DAYS</th>
                  <th>HOURS</th>
                  <th>LOCATION</th>
                  <th>DIVISION</th>
                </tr>
              </thead>
              <tbody>
                {VERIFIED_SCHEDULE.map((row) => (
                  <tr key={row.id}>
                    <td className="sport-col">
                      <strong>{row.sport}</strong>
                    </td>
                    <td>{row.days}</td>
                    <td>{row.hours}</td>
                    <td>{row.location}</td>
                    <td>{row.division}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 10 — JOIN IGNITE (INLINE) */}
      <section id="join" className="arena-join-section">
        <div className="section-header" data-reveal="up">
          <span className="section-kicker">10 — JOIN IGNITE</span>
          <h2 className="section-title">BECOME PART OF THE SQUAD</h2>
          <p className="section-subtitle">
            Submit your details below for Season 2026 tryouts and club orientation — right here on the page.
          </p>
        </div>

        <div className="inline-join-card" data-reveal="up" data-delay="100">
          {!formSubmitted ? (
            <form onSubmit={handleFormSubmit} className="join-form">
              <div className="form-group">
                <label htmlFor="student-name">FULL NAME</label>
                <input
                  id="student-name"
                  type="text"
                  required
                  placeholder="Alex Morgan"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="student-id">STUDENT ID</label>
                  <input
                    id="student-id"
                    type="text"
                    required
                    placeholder="e.g. ISC-2026-8941"
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="student-email">CAMPUS EMAIL</label>
                  <input
                    id="student-email"
                    type="email"
                    required
                    placeholder="alex@campus.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="sport-select">PRIMARY SPORT</label>
                  <select
                    id="sport-select"
                    value={formData.sport}
                    onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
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

                <div className="form-group">
                  <label htmlFor="experience-level">EXPERIENCE LEVEL</label>
                  <select
                    id="experience-level"
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  >
                    <option value="recreational">Recreational / Social Play</option>
                    <option value="competitive">Competitive / Club Division</option>
                    <option value="varsity">Varsity Candidate</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="sports-cut-button primary submit-reg-btn">
                <span>JOIN IGNITE SPORTS CLUB</span>
                <ArrowRight size={18} />
              </button>
            </form>
          ) : (
            <div className="form-success-box">
              <CheckCircle2 size={54} color="#EDE3DA" />
              <h3>REGISTRATION CONFIRMED!</h3>
              <p>
                Welcome, <strong>{formData.name}</strong>. Your tryout slot for{' '}
                <strong>{formData.sport.toUpperCase()}</strong> has been submitted. Check your
                campus email for orientation dates and equipment guidelines.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 11 — FOOTER */}
      <footer className="arena-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="brand-crest-icon">
              <img
                src={igniteLogo}
                alt="IGNITE SPORTS CLUB Logo"
                className="brand-crest-logo-img"
              />
            </div>
            <div className="footer-brand-text">
              <span className="footer-brand-title">IGNITE SPORTS CLUB</span>
              <span className="footer-brand-est">EST. 2026 • EAST CAMPUS ARENA</span>
            </div>
          </div>

          <div className="footer-meta-links">
            <span className="footer-meta-item">
              <Mail size={14} />
              ignite@campus-sports.edu
            </span>
            <span className="footer-meta-item">
              <Share2 size={14} />
              @ignitesportsclub
            </span>
            <span className="footer-meta-item">
              <Globe size={14} />
              East Campus Sports Complex
            </span>
          </div>

          <p className="footer-copyright">
            © 2026 IGNITE SPORTS CLUB. ALL RIGHTS RESERVED. MORE THAN A GAME. WE ARE A TEAM.
          </p>
        </div>
      </footer>
    </main>
  );
};

export const App: React.FC = () => {
  const [portalRoute, setPortalRoute] = useState<string>(resolvePortalRoute);

  useEffect(() => {
    const onHashChange = () => {
      setPortalRoute(resolvePortalRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((hash: string) => {
    if (typeof window !== 'undefined') {
      window.location.hash = hash;
      setPortalRoute(resolvePortalRoute());
    }
  }, []);

  return (
    <AuthProvider>
      {portalRoute === '#/login' ? (
        <LoginPage onNavigate={navigate} />
      ) : portalRoute === '#/register' ? (
        <MemberRegisterPage onNavigate={navigate} />
      ) : portalRoute === '#/forgot-password' ? (
        <ForgotPasswordPage />
      ) : portalRoute === '#/reset-password' ? (
        <ResetPasswordPage onNavigate={navigate} />
      ) : portalRoute === '#/status' ? (
        <ApplicationStatusPage onNavigate={navigate} />
      ) : portalRoute === '#/portal' ? (
        <PortalGuard onNavigate={navigate}>
          <MemberDashboardPage onNavigate={navigate} />
        </PortalGuard>
      ) : portalRoute === '#/portal/admin' ? (
        <PortalGuard requireAdminViewer onNavigate={navigate}>
          <AdminMembershipReviewPage onNavigate={navigate} />
        </PortalGuard>
      ) : (
        <PublicSite />
      )}
    </AuthProvider>
  );
};

export default App;
