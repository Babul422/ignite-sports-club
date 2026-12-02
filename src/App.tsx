import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CinematicLanding } from './components/intro/CinematicLanding';
import { AdminPanelPage } from './components/AdminPanelPage';
import igniteLogo from './assets/ignite-logo.jpg';
import {
  Trophy,
  Users,
  Calendar,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Clock,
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
  id: string;
  name: string;
  icon: typeof Trophy;
  facility: string;
  seasonStatus: string;
  levels: string;
  schedule: string;
  equipment: string;
  tag: string;
  squadSize: string;
}

const SPORTS_DATA: SportCategory[] = [
  {
    id: 'football',
    name: 'FOOTBALL',
    icon: Trophy,
    facility: 'Main Turf Arena (Pitch 1)',
    seasonStatus: 'Spring League • Tryouts Open',
    levels: 'Recreational • Competitive • Varsity',
    schedule: 'Mon, Wed, Fri • 17:00 - 19:30',
    equipment: 'Full match kits & training bibs provided',
    tag: '11v11 TURF LEAGUE',
    squadSize: 'Squad of 22',
  },
  {
    id: 'cricket',
    name: 'CRICKET',
    icon: Target,
    facility: 'East Cricket Ground & Practice Nets',
    seasonStatus: 'T20 Cup Series • Nets Active',
    levels: 'Beginner Nets • Club Division • Varsity XI',
    schedule: 'Tue, Thu, Sat • 16:30 - 19:00',
    equipment: 'Protective gear & match balls supplied',
    tag: 'T20 & NETS CHAMPIONSHIP',
    squadSize: 'Squad of 16',
  },
  {
    id: 'basketball',
    name: 'BASKETBALL',
    icon: Users,
    facility: 'Indoor Sports Complex (Court A)',
    seasonStatus: 'Inter-Collegiate • Varsity Prep',
    levels: 'Open Scrimmages • Men & Women Varsity',
    schedule: 'Mon, Wed, Sat • 18:00 - 20:30',
    equipment: 'Regulation hardwood courts & game balls',
    tag: '5v5 HARDWOOD ARENA',
    squadSize: 'Squad of 12',
  },
  {
    id: 'badminton',
    name: 'BADMINTON',
    icon: Calendar,
    facility: 'Racquet Sports Center (Courts 1-6)',
    seasonStatus: 'Open Singles & Doubles Ladder',
    levels: 'Social Play • Club Ranked • Varsity Squad',
    schedule: 'Tue, Thu, Sun • 17:00 - 19:30',
    equipment: 'Yonex synthetic courts & feather shuttles',
    tag: 'SINGLES & DOUBLES LADDER',
    squadSize: 'Open Division',
  },
];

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

export const App: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    return (
      typeof window !== 'undefined' &&
      (window.location.pathname === '/admin' || window.location.hash === '#/admin')
    );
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
    gsap.registerPlugin(ScrollTrigger);
    if (!rootRef.current) return;

    const mm = gsap.matchMedia();

    const animateHeaderIn = (tl: gsap.core.Timeline, section: Element, at = 0) => {
      const kicker = section.querySelector('.section-kicker');
      const title = section.querySelector('.section-title');
      const subtitle = section.querySelector('.section-subtitle');
      if (kicker) tl.from(kicker, { opacity: 0, x: -20, duration: 0.25, ease: 'power3.out' }, at);
      if (title) {
        tl.from(
          title,
          { opacity: 0, y: 26, clipPath: 'inset(0 0 100% 0)', duration: 0.32, ease: 'power3.out' },
          at + 0.04
        );
      }
      if (subtitle) {
        tl.from(subtitle, { opacity: 0, y: 16, duration: 0.25, ease: 'power3.out' }, at + 0.1);
      }
    };

    // DESKTOP: Pinned Scroll-Driven Storytelling (Scenes 03 - 09 -> natural Footer)
    mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
      // SCENE 03 — SPORTS DISCIPLINES
      const disciplines = rootRef.current?.querySelector('#disciplines');
      if (disciplines) {
        const cards = gsap.utils.toArray<HTMLElement>('.discipline-showcase-card', disciplines);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: disciplines, start: 'top top', end: '+=155%', pin: true, scrub: 0.8 },
        });
        animateHeaderIn(tl, disciplines, 0);
        cards.forEach((card, i) => {
          tl.from(
            card,
            { opacity: 0, y: 60, rotateX: 8, scale: 0.94, duration: 0.32, ease: 'power3.out' },
            0.18 + i * 0.14
          );
        });
        tl.to(
          [disciplines.querySelector('.section-header'), ...cards],
          { opacity: 0, y: -36, scale: 0.96, duration: 0.22, ease: 'power2.in' },
          0.86
        );
      }

      // SCENE 04 — SPORTS FACILITIES
      const facilities = rootRef.current?.querySelector('#facilities');
      if (facilities) {
        const cards = gsap.utils.toArray<HTMLElement>('.facility-card', facilities);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: facilities, start: 'top top', end: '+=145%', pin: true, scrub: 0.8 },
        });
        animateHeaderIn(tl, facilities, 0);
        cards.forEach((card, i) => {
          const xOffset = i % 2 === 0 ? -28 : 28;
          tl.from(
            card,
            { opacity: 0, x: xOffset, y: 36, scale: 0.95, duration: 0.3, ease: 'power3.out' },
            0.18 + i * 0.14
          );
        });
        tl.to(
          [facilities.querySelector('.section-header'), ...cards],
          { opacity: 0, scale: 0.95, y: -30, duration: 0.22, ease: 'power2.in' },
          0.86
        );
      }

      // SCENE 05 — EVENTS AND COMPETITIONS (Featured Event + Sequential Cards)
      const events = rootRef.current?.querySelector('#events');
      if (events) {
        const cards = gsap.utils.toArray<HTMLElement>('.event-card', events);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: events, start: 'top top', end: '+=150%', pin: true, scrub: 0.8 },
        });
        animateHeaderIn(tl, events, 0);
        if (cards[0]) {
          tl.from(
            cards[0],
            { opacity: 0, y: 48, scale: 0.93, duration: 0.32, ease: 'power3.out' },
            0.18
          );
        }
        cards.slice(1).forEach((card, i) => {
          tl.from(
            card,
            { opacity: 0, y: 44, scale: 0.96, duration: 0.28, ease: 'power3.out' },
            0.34 + i * 0.14
          );
        });
        tl.to(
          [events.querySelector('.section-header'), ...cards],
          { opacity: 0, y: -32, duration: 0.22, ease: 'power2.in' },
          0.86
        );
      }

      // SCENE 06 — COMMUNITY
      const community = rootRef.current?.querySelector('#community');
      if (community) {
        const cards = gsap.utils.toArray<HTMLElement>('.community-card', community);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: community, start: 'top top', end: '+=140%', pin: true, scrub: 0.8 },
        });
        animateHeaderIn(tl, community, 0);
        cards.forEach((card, i) => {
          const metric = card.querySelector('.community-metric');
          const startAt = 0.18 + i * 0.14;
          tl.from(card, { opacity: 0, y: 46, scale: 0.95, duration: 0.3, ease: 'power3.out' }, startAt);
          if (metric) {
            tl.from(metric, { opacity: 0, x: 14, duration: 0.2, ease: 'power2.out' }, startAt + 0.12);
          }
        });
        tl.to(
          [community.querySelector('.section-header'), ...cards],
          { opacity: 0, y: -32, scale: 0.96, duration: 0.22, ease: 'power2.in' },
          0.86
        );
      }

      // SCENE 07 — LEADERSHIP AND TEAM (Organisational Hierarchy)
      const leadership = rootRef.current?.querySelector('#leadership');
      if (leadership) {
        const topTier = leadership.querySelectorAll('.org-tier-top .leader-card');
        const connectors = leadership.querySelectorAll('.org-connector');
        const midTier = leadership.querySelectorAll('.org-tier-mid .leader-card');
        const headsTier = leadership.querySelectorAll('.org-tier-heads .leader-card');
        const org = leadership.querySelector('.org-hierarchy');

        const tl = gsap.timeline({
          scrollTrigger: { trigger: leadership, start: 'top top', end: '+=165%', pin: true, scrub: 0.8 },
        });
        animateHeaderIn(tl, leadership, 0);
        if (topTier.length) {
          tl.from(topTier, { opacity: 0, y: 36, scale: 0.92, duration: 0.24, ease: 'power3.out' }, 0.16);
        }
        if (connectors[0]) {
          tl.from(connectors[0], { scaleY: 0, transformOrigin: 'top center', duration: 0.14 }, 0.32);
        }
        if (midTier.length) {
          tl.from(
            midTier,
            { opacity: 0, y: 32, scale: 0.95, duration: 0.24, stagger: 0.1, ease: 'power3.out' },
            0.38
          );
        }
        if (connectors[1]) {
          tl.from(connectors[1], { scaleY: 0, transformOrigin: 'top center', duration: 0.14 }, 0.56);
        }
        if (headsTier.length) {
          tl.from(
            headsTier,
            { opacity: 0, y: 32, scale: 0.95, duration: 0.24, stagger: 0.1, ease: 'power3.out' },
            0.62
          );
        }
        if (org) {
          tl.to(
            [leadership.querySelector('.section-header'), org],
            { opacity: 0, y: -32, scale: 0.96, duration: 0.2, ease: 'power2.in' },
            0.88
          );
        }
      }

      // SCENE 08 — GALLERY (Staggered Image Masks + Captions)
      const gallery = rootRef.current?.querySelector('#gallery');
      if (gallery) {
        const cards = gsap.utils.toArray<HTMLElement>('.gallery-card', gallery);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: gallery, start: 'top top', end: '+=160%', pin: true, scrub: 0.8 },
        });
        animateHeaderIn(tl, gallery, 0);
        cards.forEach((card, i) => {
          const media = card.querySelector('.gallery-media');
          const caption = card.querySelector('.gallery-caption');
          const startAt = 0.16 + i * 0.1;

          tl.from(card, { opacity: 0, y: 34, duration: 0.24, ease: 'power3.out' }, startAt);
          if (media) {
            tl.from(
              media,
              { clipPath: 'inset(100% 0 0 0)', scale: 1.12, duration: 0.3, ease: 'power3.out' },
              startAt + 0.02
            );
          }
          if (caption) {
            tl.from(caption, { opacity: 0, y: 12, duration: 0.18, ease: 'power2.out' }, startAt + 0.14);
          }
        });
        tl.to(
          [gallery.querySelector('.section-header'), ...cards],
          { opacity: 0, y: -30, scale: 0.96, duration: 0.2, ease: 'power2.in' },
          0.88
        );
      }

      // WEEKLY SCHEDULE
      const schedule = rootRef.current?.querySelector('#schedule');
      if (schedule) {
        const wrap = schedule.querySelector('.schedule-table-wrap');
        const rows = schedule.querySelectorAll('tbody tr');
        const tl = gsap.timeline({
          scrollTrigger: { trigger: schedule, start: 'top top', end: '+=120%', pin: true, scrub: 0.8 },
        });
        animateHeaderIn(tl, schedule, 0);
        if (wrap) {
          tl.from(wrap, { opacity: 0, y: 32, duration: 0.26, ease: 'power3.out' }, 0.18);
        }
        if (rows.length) {
          tl.from(
            rows,
            { opacity: 0, y: 18, duration: 0.22, stagger: 0.09, ease: 'power2.out' },
            0.3
          );
        }
        tl.to(
          [schedule.querySelector('.section-header'), wrap],
          { opacity: 0, y: -28, duration: 0.2, ease: 'power2.in' },
          0.86
        );
      }

      // SCENE 09 — JOIN IGNITE (Releases cleanly into SCENE 10 — FOOTER)
      const join = rootRef.current?.querySelector('#join');
      if (join) {
        const joinCard = join.querySelector('.inline-join-card');
        const tl = gsap.timeline({
          scrollTrigger: { trigger: join, start: 'top top', end: '+=105%', pin: true, scrub: 0.8 },
        });
        animateHeaderIn(tl, join, 0);
        if (joinCard) {
          tl.from(
            joinCard,
            { opacity: 0, y: 42, scale: 0.96, duration: 0.38, ease: 'power3.out' },
            0.22
          );
        }
      }
    }, rootRef);

    // MOBILE: Lighter unpinned staggered reveals
    mm.add('(max-width: 820px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.section-header').forEach((header) => {
        gsap.from(header, {
          opacity: 0,
          y: 22,
          duration: 0.55,
          ease: 'power3.out',
          scrollTrigger: { trigger: header, start: 'top 85%', once: true },
        });
      });

      const mobileGroups = [
        { container: '.disciplines-static-grid', item: '.discipline-showcase-card' },
        { container: '.facilities-grid', item: '.facility-card' },
        { container: '.events-grid', item: '.event-card' },
        { container: '.community-grid', item: '.community-card' },
        { container: '.org-hierarchy', item: '.leader-card' },
        { container: '.gallery-grid', item: '.gallery-card' },
      ];

      mobileGroups.forEach(({ container, item }) => {
        const items = gsap.utils.toArray<HTMLElement>(`${container} ${item}`);
        if (!items.length) return;
        gsap.from(items, {
          opacity: 0,
          y: 24,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: container, start: 'top 84%', once: true },
        });
      });

      const joinCard = rootRef.current?.querySelector('.inline-join-card');
      if (joinCard) {
        gsap.from(joinCard, {
          opacity: 0,
          y: 24,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: { trigger: joinCard, start: 'top 85%', once: true },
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

  if (isAdminRoute) {
    return (
      <div className="ig-app">
        <AdminPanelPage
          onBackHome={() => {
            if (typeof window !== 'undefined' && window.location.hash === '#/admin') {
              window.location.hash = '';
            }
            setIsAdminRoute(false);
          }}
        />
      </div>
    );
  }

  return (
    <main ref={rootRef} className="sports-app-root single-page-experience">
      {/* 01 — CINEMATIC HERO & 02 — ABOUT IGNITE */}
      <CinematicLanding />

      {/* 03 — SPORTS DISCIPLINES */}
      <section id="disciplines" className="arena-disciplines-section">
        <div className="section-header" data-reveal="up">
          <span className="section-kicker">03 — SPORTS DISCIPLINES</span>
          <h2 className="section-title">FOUR PILLARS OF IGNITE</h2>
          <p className="section-subtitle">
            Football, Cricket, Basketball, and Badminton — each backed by dedicated venues, structured coaching, and varsity squads.
          </p>
        </div>

        <div className="disciplines-banner-grid disciplines-static-grid">
          {SPORTS_DATA.map((sport, index) => {
            const IconComponent = sport.icon;
            return (
              <article
                key={sport.id}
                className="discipline-item discipline-showcase-card"
                data-reveal="up"
                data-delay={String(index * 90)}
              >
                <div className="disc-header-row">
                  <div className="disc-icon-badge">
                    <IconComponent size={22} className="disc-icon" />
                  </div>
                  <span className="disc-status-tag">
                    <span className="tag-pulsar" />
                    {sport.seasonStatus.split('•')[1]?.trim() || 'ACTIVE'}
                  </span>
                </div>

                <div className="disc-info">
                  <strong className="disc-name">{sport.name}</strong>
                  <span className="disc-category-tag">{sport.tag}</span>
                  <span className="disc-venue">{sport.facility}</span>
                </div>

                <div className="disc-specs-list">
                  <div className="disc-spec-row">
                    <Clock size={14} />
                    <span>{sport.schedule}</span>
                  </div>
                  <div className="disc-spec-row">
                    <Users size={14} />
                    <span>{sport.levels}</span>
                  </div>
                  <div className="disc-spec-row">
                    <Sparkles size={14} />
                    <span>{sport.equipment}</span>
                  </div>
                </div>

                <div className="disc-card-footer">
                  <div className="disc-levels-pill">{sport.squadSize}</div>
                  <span className="disc-select-prompt">{sport.seasonStatus.split('•')[0].trim()}</span>
                </div>
              </article>
            );
          })}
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

        <div className="events-grid">
          {EVENTS_DATA.map((evt, index) => (
            <article
              key={evt.code}
              className="event-card"
              data-reveal="up"
              data-delay={String(index * 90)}
            >
              <div className="event-top-row">
                <span className="event-code">{evt.code}</span>
                <span className="event-date">{evt.date}</span>
              </div>
              <h3 className="event-title">{evt.title}</h3>
              <p className="event-sport">{evt.sport}</p>
              <p className="event-desc">{evt.description}</p>
              <div className="event-venue-row">
                <MapPin size={15} />
                <span>{evt.venue}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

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

      {/* 09 — WEEKLY SCHEDULE */}
      <section id="schedule" className="arena-schedule-section">
        <div className="section-header" data-reveal="up">
          <span className="section-kicker">09 — WEEKLY SCHEDULE</span>
          <h2 className="section-title">TRAINING TIMETABLE</h2>
          <p className="section-subtitle">
            Regular weekly practice windows across all four club disciplines.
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
              {SPORTS_DATA.map((sport) => (
                <tr key={sport.id}>
                  <td className="sport-col">
                    <strong>{sport.name}</strong>
                  </td>
                  <td>{sport.schedule.split('•')[0]}</td>
                  <td>{sport.schedule.split('•')[1] || '17:00 - 19:30'}</td>
                  <td>{sport.facility.split('(')[0]}</td>
                  <td>{sport.squadSize}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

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

export default App;
