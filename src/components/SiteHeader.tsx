import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import igniteDragonEmblem from '../assets/ignite-dragon-emblem.png';

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'disciplines', label: 'Sports' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'events', label: 'Events' },
  { id: 'leadership', label: 'Team' },
  { id: 'gallery', label: 'Gallery' },
];

export const SiteHeader: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className={`forge-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="forge-header-inner">
        <a
          href="#hero"
          className="forge-brand"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('hero');
          }}
          aria-label="IGNITE Sports Club — Back to top"
        >
          <img
            src={igniteDragonEmblem}
            alt=""
            className="forge-brand-crest"
          />
          <span className="forge-brand-text">IGNITE SPORTS CLUB</span>
        </a>

        <nav className="forge-nav" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="forge-nav-link"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.id);
              }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="forge-header-actions">
          <a href="#/login" className="forge-nav-link forge-login-link">
            Member Login
          </a>

          <a
            href="#join"
            className="sports-cut-button primary forge-header-cta"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('join');
            }}
          >
            Join IGNITE
          </a>

          <button
            type="button"
            className="forge-mobile-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="forge-mobile-drawer" aria-label="Mobile Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="forge-mobile-link"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.id);
              }}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#/login"
            className="forge-mobile-link"
            onClick={() => setMenuOpen(false)}
          >
            Member Login
          </a>
          <a
            href="#join"
            className="sports-cut-button primary forge-mobile-cta"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('join');
            }}
          >
            Join IGNITE
          </a>
        </nav>
      )}
    </header>
  );
};
