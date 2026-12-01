import React, { useState, useCallback, useEffect } from 'react';
import { Navbar, type PageView } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { SportsSelectionPage } from './components/SportsSelectionPage';
import { SportDetailPage } from './components/SportDetailPage';
import { FinalRegistrationPage } from './components/FinalRegistrationPage';
import { AdminPanelPage } from './components/AdminPanelPage';
import { SPORTS_CATALOG, type SportId } from './data/igniteData';
import './App.css';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<PageView>(() => {
    if (
      typeof window !== 'undefined' &&
      (window.location.pathname === '/admin' || window.location.hash === '#/admin')
    ) {
      return 'admin';
    }
    return 'home';
  });
  const [selectedSports, setSelectedSports] = useState<SportId[]>([]);
  const [activeSportId, setActiveSportId] = useState<SportId>('basketball');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView, activeSportId]);

  const handleNavigateHome = useCallback((sectionId?: string) => {
    setCurrentView('home');
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    }
  }, []);

  const handleNavigateSports = useCallback(() => {
    setCurrentView('sports');
  }, []);

  const handleToggleSport = useCallback((id: SportId) => {
    setSelectedSports((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleViewSportDetails = useCallback((id: SportId) => {
    setActiveSportId(id);
    setCurrentView('sport-detail');
  }, []);

  return (
    <div className="ig-app">
      <Navbar
        currentView={currentView}
        selectedCount={selectedSports.length}
        onNavigateHome={handleNavigateHome}
        onNavigateSports={handleNavigateSports}
      />

      {currentView === 'home' && <HomePage onExploreSports={handleNavigateSports} />}

      {currentView === 'sports' && (
        <SportsSelectionPage
          selectedSports={selectedSports}
          onToggleSport={handleToggleSport}
          onViewSportDetails={handleViewSportDetails}
          onProceedToRegister={() => setCurrentView('register')}
          onBackHome={() => handleNavigateHome()}
        />
      )}

      {currentView === 'register' && (
        <FinalRegistrationPage
          selectedSports={selectedSports}
          onRemoveSport={handleToggleSport}
          onBackToSports={handleNavigateSports}
          onViewSportDetails={handleViewSportDetails}
        />
      )}

      {currentView === 'admin' && (
        <AdminPanelPage onBackHome={() => handleNavigateHome()} />
      )}

      {currentView === 'sport-detail' && (
        <SportDetailPage
          sport={SPORTS_CATALOG[activeSportId]}
          isSelected={selectedSports.includes(activeSportId)}
          onToggleSelect={handleToggleSport}
          onBackToSports={handleNavigateSports}
        />
      )}
    </div>
  );
};

export default App;
