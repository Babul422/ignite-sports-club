import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export type PageView = 'home' | 'sports' | 'sport-detail' | 'register' | 'admin';

interface NavbarProps {
  currentView: PageView;
  selectedCount: number;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateSports: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  selectedCount,
  onNavigateHome,
  onNavigateSports,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (sectionId?: string) => {
    setMobileOpen(false);
    onNavigateHome(sectionId);
  };

  const handleSportsClick = () => {
    setMobileOpen(false);
    onNavigateSports();
  };

  return (
    <header className={`ig-nav ${scrolled ? 'ig-nav--scrolled' : ''}`}>
      <div className="ig-nav__inner">
        <button
          type="button"
          className="ig-nav__brand"
          onClick={() => handleLinkClick()}
          aria-label="IGNITE CLUB Home"
        >
          <span className="ig-nav__mark" aria-hidden="true" />
          <span className="ig-nav__wordmark">IGNITE CLUB</span>
        </button>

        <nav className="ig-nav__links" aria-label="Primary">
          <button
            type="button"
            className={`ig-nav__link ${currentView === 'home' ? 'is-active' : ''}`}
            onClick={() => handleLinkClick('events')}
          >
            Events
          </button>
          <button
            type="button"
            className="ig-nav__link"
            onClick={() => handleLinkClick('facilities')}
          >
            Facilities
          </button>
          <button
            type="button"
            className="ig-nav__link"
            onClick={() => handleLinkClick('schedule')}
          >
            Schedule
          </button>
          <button
            type="button"
            className="ig-nav__link"
            onClick={() => handleLinkClick('contact')}
          >
            Contact
          </button>
        </nav>

        <div className="ig-nav__actions">
          <button
            type="button"
            className={`ig-nav__cta ${currentView === 'sports' ? 'is-active' : ''}`}
            onClick={handleSportsClick}
          >
            <span>Explore Sports</span>
            {selectedCount > 0 && (
              <span className="ig-nav__badge" aria-label={`${selectedCount} sports selected`}>
                {selectedCount}
              </span>
            )}
            <ArrowUpRight size={16} />
          </button>

          <button
            type="button"
            className="ig-nav__mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="ig-mobile-menu" role="dialog" aria-label="Mobile navigation">
          <div className="ig-mobile-menu__links">
            <button type="button" onClick={() => handleLinkClick('events')}>
              <span>01</span> Events
            </button>
            <button type="button" onClick={() => handleLinkClick('about')}>
              <span>02</span> About
            </button>
            <button type="button" onClick={() => handleLinkClick('contact')}>
              <span>03</span> Contact
            </button>
            <button type="button" className="ig-mobile-menu__cta" onClick={handleSportsClick}>
              Explore Sports {selectedCount > 0 ? `(${selectedCount})` : ''}
              <ArrowUpRight size={18} />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
