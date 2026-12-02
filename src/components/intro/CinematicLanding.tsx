import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CameraFrameCache, cleanMoundsImage } from './mp4FrameCache';
import './CinematicLanding.css';

gsap.registerPlugin(ScrollTrigger);

const HERO_PLATE_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061107_c3030a30-c49e-4b74-be3f-c8a0750c193b.png&w=1344&q=85';
const S2_PLATE_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061140_af2262a5-c52c-472a-be3c-ccfbdf621c3a.png&w=1344&q=85';
const MOUNDS_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_071757_11ac0e5d-35f5-4e49-bdab-2cee6a7a2ae3.png&w=1344&q=85';
const CAMERA_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261123_061238_19527355-b1cd-46dc-b72e-6eb7e0efd788.mp4';

const QOUT = 'cubic-bezier(.25,1,.5,1)';
const COUT = 'cubic-bezier(.33,1,.68,1)';

const LETTER_DELAYS = [0, 100, 270, 240, 200, 370];
const CAPTION_DELAYS = [730, 870, 970, 1000];

export const CinematicLanding: React.FC = () => {
  const stageRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const plateH1Ref = useRef<HTMLImageElement>(null);
  const camCanvasRef = useRef<HTMLCanvasElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const moundLRef = useRef<HTMLImageElement>(null);
  const moundRRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const about = aboutRef.current;
    const plateH1 = plateH1Ref.current;
    const camCanvas = camCanvasRef.current;
    const word = wordRef.current;
    const moundL = moundLRef.current;
    const moundR = moundRRef.current;

    if (!stage || !about || !plateH1 || !camCanvas || !word || !moundL || !moundR) {
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      stage.classList.add('rm');
    }

    let activeAnims: Animation[] = [];
    const timers: number[] = [];
    const rafIds: number[] = [];
    let destroyed = false;
    let cleanedBlobUrl: string | null = null;
    let introFinished = false;

    const frameCache = new CameraFrameCache();

    const trackAnim = (el: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
      const anim = el.animate(keyframes, { ...options, fill: 'both' });
      activeAnims.push(anim);
      return anim;
    };

    const runIntro = () => {
      trackAnim(
        plateH1,
        [{ transform: 'scale(1.3)' }, { transform: 'none' }],
        { duration: 1350, delay: 0, easing: QOUT }
      );

      const logo = stage.querySelector('.logo');
      if (logo) {
        trackAnim(
          logo,
          [{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 400, delay: 150, easing: COUT }
        );
      }

      const est = stage.querySelector('.header-est');
      if (est) {
        trackAnim(
          est,
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 350, delay: 300, easing: 'linear' }
        );
      }

      trackAnim(
        moundR,
        [{ transform: 'translateX(45%)' }, { transform: 'none' }],
        { duration: 1700, delay: 0, easing: QOUT }
      );
      trackAnim(
        moundL,
        [{ transform: 'translateX(-45%)' }, { transform: 'none' }],
        { duration: 1700, delay: 40, easing: QOUT }
      );

      const h1Span = stage.querySelector('.h1 h1 > span');
      if (h1Span) {
        trackAnim(
          h1Span,
          [{ transform: 'translateY(-100%)' }, { transform: 'none' }],
          { duration: 950, delay: 390, easing: COUT }
        );
      }

      const bodySpan = stage.querySelector('.h1 .h1-body > span');
      if (bodySpan) {
        trackAnim(
          bodySpan,
          [{ transform: 'translateY(100%)' }, { transform: 'none' }],
          { duration: 900, delay: 450, easing: COUT }
        );
      }

      const letters = word.querySelectorAll('i');
      letters.forEach((letter, idx) => {
        const d = LETTER_DELAYS[idx] ?? 0;
        trackAnim(
          letter,
          [
            { opacity: 0, transform: 'translateY(0.06em)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 450, delay: 630 + d, easing: COUT }
        );
      });

      const captionRows = stage.querySelectorAll('.cap .mi');
      captionRows.forEach((row, idx) => {
        const d = CAPTION_DELAYS[idx] ?? 1000;
        trackAnim(
          row,
          [{ transform: 'translateY(100%)' }, { transform: 'none' }],
          { duration: 220, delay: d, easing: COUT }
        );
      });

      timers.push(
        window.setTimeout(() => {
          if (destroyed) return;
          introFinished = true;
          for (const anim of activeAnims) {
            try {
              anim.commitStyles();
            } catch {
              // ignore
            }
            anim.cancel();
          }
          activeAnims = [];
        }, 1800)
      );
    };

    if (!reducedMotion) {
      timers.push(
        window.setTimeout(() => {
          if (!destroyed) {
            void frameCache.load(CAMERA_VIDEO_URL);
          }
        }, 1200)
      );
    }

    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const plateReady = plateH1.decode ? plateH1.decode().catch(() => {}) : Promise.resolve();
    const moundsReady = cleanMoundsImage(MOUNDS_URL)
      .then(async (url) => {
        if (destroyed) return;
        if (url !== MOUNDS_URL) {
          cleanedBlobUrl = url;
        }
        moundL.src = url;
        moundR.src = url;
        await Promise.all([
          moundL.decode ? moundL.decode().catch(() => {}) : Promise.resolve(),
          moundR.decode ? moundR.decode().catch(() => {}) : Promise.resolve(),
        ]);
      })
      .catch(() => {});

    let introStarted = false;
    const startIntro = () => {
      if (introStarted || destroyed) return;
      introStarted = true;
      stage.classList.remove('pre');
      if (!reducedMotion) {
        runIntro();
      } else {
        introFinished = true;
      }
    };

    Promise.all([fontsReady, plateReady, moundsReady]).then(() => {
      if (destroyed) return;
      rafIds.push(
        requestAnimationFrame(() => {
          rafIds.push(requestAnimationFrame(startIntro));
        })
      );
    });

    timers.push(window.setTimeout(startIntro, 2500));

    // GSAP MatchMedia: Pinned Storytelling on Desktop, Lighter Transitions on Mobile
    const mm = gsap.matchMedia();
    let lastProgress = 0;

    const setupHeroScrub = (pinHero: boolean) => {
      const h1Container = stage.querySelector<HTMLElement>('.h1');
      const wordInner = word.querySelector<HTMLElement>('span');

      ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: pinHero ? '+=115%' : 'bottom top',
        pin: pinHero,
        pinSpacing: pinHero,
        scrub: 0.7,
        onUpdate: (self) => {
          const p = self.progress;
          const dir: 1 | -1 = p >= lastProgress ? 1 : -1;
          lastProgress = p;

          if (frameCache.ready && p > 0.01 && p < 0.995) {
            stage.classList.add('cam-on');
            frameCache.drawAtProgress(camCanvas, p, dir);
          } else {
            stage.classList.remove('cam-on');
          }

          if (!introFinished && p <= 0.01) return;

          if (wordInner) {
            const wordShift = p * 115;
            const wordOpacity = Math.max(0, 1 - p * 1.35);
            const wordBlur = p * 9;
            wordInner.style.transform = `scaleX(1.05) translate3d(0, ${wordShift}px, 0)`;
            wordInner.style.opacity = String(wordOpacity);
            wordInner.style.filter = wordBlur > 0.2 ? `blur(${wordBlur.toFixed(1)}px)` : 'none';
          }

          const moundShift = p * 46;
          moundL.style.transform = `translate3d(-${moundShift}%, 0, 0)`;
          moundR.style.transform = `translate3d(${moundShift}%, 0, 0)`;

          plateH1.style.transform = `scale(${1 + p * 0.1})`;

          if (h1Container) {
            h1Container.style.opacity = String(Math.max(0, 1 - p * 1.65));
            h1Container.style.transform = `translate3d(0, ${-p * 42}px, 0)`;
          }
        },
      });
    };

    // Desktop Pinned Storytelling (Scenes 01 & 02)
    mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
      setupHeroScrub(true);

      const aboutPlate = about.querySelector<HTMLElement>('.about-plate');
      const aboutKicker = about.querySelector<HTMLElement>('.section-kicker');
      const aboutTitle = about.querySelector<HTMLElement>('.about-title');
      const aboutBody = about.querySelector<HTMLElement>('.about-body');
      const aboutCopy = about.querySelector<HTMLElement>('.about-copy');
      const aboutCardsGrid = about.querySelector<HTMLElement>('.about-cards-grid');
      const aboutCards = gsap.utils.toArray<HTMLElement>('.about-art-card', about);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: about,
          start: 'top top',
          end: '+=135%',
          pin: true,
          scrub: 0.8,
        },
      });

      if (aboutPlate) {
        tl.fromTo(
          aboutPlate,
          { scale: 1.14, yPercent: -4, opacity: 0.35 },
          { scale: 1.0, yPercent: 4, opacity: 0.72, duration: 0.85, ease: 'power2.out' },
          0
        );
      }

      if (aboutKicker) {
        tl.from(aboutKicker, { opacity: 0, x: -24, duration: 0.25, ease: 'power3.out' }, 0.04);
      }
      if (aboutTitle) {
        tl.from(
          aboutTitle,
          { opacity: 0, y: 34, clipPath: 'inset(0 0 100% 0)', duration: 0.35, ease: 'power3.out' },
          0.08
        );
      }
      if (aboutBody) {
        tl.from(aboutBody, { opacity: 0, y: 24, duration: 0.3, ease: 'power3.out' }, 0.16);
      }

      aboutCards.forEach((card, i) => {
        const img = card.querySelector('.about-card-img');
        const caption = card.querySelector('.about-card-caption');
        const startAt = 0.22 + i * 0.14;

        tl.from(card, { opacity: 0, y: 40, duration: 0.3, ease: 'power3.out' }, startAt);
        if (img) {
          tl.from(
            img,
            { clipPath: 'inset(100% 0 0 0)', scale: 1.1, duration: 0.38, ease: 'power3.out' },
            startAt + 0.03
          );
        }
        if (caption) {
          tl.from(caption, { opacity: 0, y: 14, duration: 0.22, ease: 'power2.out' }, startAt + 0.18);
        }
      });

      // Exit Scene 02 smoothly at end of pin
      if (aboutCopy && aboutCardsGrid) {
        tl.to(
          [aboutCopy, aboutCardsGrid],
          { opacity: 0, y: -32, scale: 0.96, duration: 0.22, ease: 'power2.in' },
          0.84
        );
      }
    });

    // Mobile Lighter Transitions (Scenes 01 & 02, unpinned)
    mm.add('(max-width: 820px) and (prefers-reduced-motion: no-preference)', () => {
      setupHeroScrub(false);

      const aboutCopy = about.querySelector<HTMLElement>('.about-copy');
      if (aboutCopy) {
        gsap.from(aboutCopy, {
          opacity: 0,
          y: 28,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: { trigger: aboutCopy, start: 'top 82%', once: true },
        });
      }

      const aboutCards = gsap.utils.toArray<HTMLElement>('.about-art-card', about);
      gsap.from(aboutCards, {
        opacity: 0,
        y: 28,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.about-cards-grid', start: 'top 82%', once: true },
      });
    });

    return () => {
      destroyed = true;
      mm.revert();
      for (const anim of activeAnims) {
        anim.cancel();
      }
      activeAnims = [];
      for (const id of timers) clearTimeout(id);
      for (const id of rafIds) cancelAnimationFrame(id);
      frameCache.destroy();
      if (cleanedBlobUrl) {
        URL.revokeObjectURL(cleanedBlobUrl);
      }
    };
  }, []);

  return (
    <>
      {/* SCENE 01 — IGNITE HERO */}
      <section id="hero" className="ignite-stage pre" ref={stageRef} aria-label="Ignite Sports Club Hero">
        <img
          ref={plateH1Ref}
          className="plate plate-h1"
          src={HERO_PLATE_URL}
          alt="Ignite Sports Club iron gate in stone courtyard"
          fetchPriority="high"
          decoding="async"
        />
        <canvas ref={camCanvasRef} className="cam" width={1280} height={720} />

        <div className="shade" />

        <div className="fg">
          <div className="word" ref={wordRef} aria-hidden="true">
            <span>
              <i>I</i>
              <i>g</i>
              <i>n</i>
              <i>i</i>
              <i>t</i>
              <i>e</i>
            </span>
          </div>
          <img
            ref={moundLRef}
            className="mounds mound-l"
            src={MOUNDS_URL}
            crossOrigin="anonymous"
            alt=""
          />
          <img
            ref={moundRRef}
            className="mounds mound-r"
            src={MOUNDS_URL}
            crossOrigin="anonymous"
            alt=""
          />
        </div>

        <header>
          <div className="logo">
            <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
              <circle cx="28" cy="28" r="26" stroke="#EDE3DA" strokeWidth="1.6" />
              <circle
                cx="28"
                cy="28"
                r="21"
                stroke="#EDE3DA"
                strokeWidth="0.8"
                strokeDasharray="1.5 3"
              />
              <path
                d="M28 14C30.8 18.6 34.5 21.8 34.5 26.8C34.5 30.8 31.6 34 28 34C24.4 34 21.5 30.8 21.5 26.8C21.5 23.8 23.1 21.5 24.8 19.6C24.9 21.8 26.1 23 27.2 23.4C26.7 20.4 27.1 17 28 14Z"
                fill="#EDE3DA"
              />
              <line
                x1="17"
                y1="41"
                x2="39"
                y2="41"
                stroke="#EDE3DA"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <line
                x1="20"
                y1="45"
                x2="36"
                y2="45"
                stroke="#EDE3DA"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span className="logo-wordmark">IGNITE SPORTS CLUB</span>
          </div>
          <span className="header-est">EST. 2026 • SCROLL TO EXPLORE</span>
        </header>

        <div className="h1">
          <h1>
            <span>Forging athletic fire into lasting glory.</span>
          </h1>
          <p className="h1-body">
            <span>
              A relentless craft, where grit and discipline forge something greater than victory.
            </span>
          </p>

          <div className="captions">
            <div className="cap cap-1">
              <div className="mi">
                <span className="cap-num">01</span>
                <span className="cap-text">
                  Varsity spirit,
                  <br />
                  modern arena.
                </span>
              </div>
            </div>
            <div className="cap cap-2">
              <div className="mi">
                <span className="cap-num">02</span>
                <span className="cap-text">
                  Forged by sweat,
                  <br />
                  refined by time.
                </span>
              </div>
            </div>
            <div className="cap cap-3">
              <div className="mi">
                <span className="cap-num">03</span>
                <span className="cap-text">
                  More than sport,
                  <br />
                  enduring legacy.
                </span>
              </div>
            </div>
            <div className="cap cap-4">
              <div className="mi">
                <span className="cap-num">04</span>
                <span className="cap-text">
                  The fire lives
                  <br />
                  in how we play.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCENE 02 — ABOUT IGNITE */}
      <section id="about" ref={aboutRef} className="ignite-about-section" aria-label="About Ignite Sports Club">
        <img
          className="about-plate"
          src={S2_PLATE_URL}
          alt="Ignite Sports Club courtyard three-quarter angle"
          loading="lazy"
          decoding="async"
        />
        <div className="about-shade" />

        <div className="about-inner">
          <div className="about-copy">
            <span className="section-kicker">02 — ABOUT IGNITE</span>
            <h2 className="about-title">
              Unveiling
              <br />
              deep arenas
              <br />
              of the club.
            </h2>
            <p className="about-body">
              Step into the heart of Ignite Sports Club, where grit and discipline work together.
              Founded in 2026 as our premier collegiate athletic community, Ignite unites student
              athletes across Football, Cricket, Basketball, and Badminton under one relentless
              standard of resilience, teamwork, and championship pride.
            </p>
          </div>

          <div className="about-cards-grid">
            <div className="about-art-card">
              <div className="about-card-img about-card-img-1" />
              <div className="about-card-caption">
                <span className="about-card-num">01</span>
                <span className="about-card-label">The Stone Forge</span>
              </div>
            </div>
            <div className="about-art-card">
              <div className="about-card-img about-card-img-2" />
              <div className="about-card-caption">
                <span className="about-card-num">02</span>
                <span className="about-card-label">Tactical Halls</span>
              </div>
            </div>
            <div className="about-art-card">
              <div className="about-card-img about-card-img-3" />
              <div className="about-card-caption">
                <span className="about-card-num">03</span>
                <span className="about-card-label">Anvil &amp; Grit</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
