import { useState, useEffect, useCallback } from 'react';
import { SiteContentProvider } from './context/SiteContentContext';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { ArchitecturalBg3D } from './components/ArchitecturalBg3D';
import { TilesCraftsHomePage } from './pages/TilesCraftsHomePage';
import {
  TilesCraftsServicesPage,
  TilesCraftsServiceDetailPage,
  TilesCollectionPage,
  TileDetailPage,
  TilesCraftsProjectsPage,
  TilesCraftsProcessPage,
  TilesCraftsAboutPage,
  TilesCraftsTeamPage,
  TilesCraftsContactPage,
  TilesCraftsBookSurveyPage,
  TileCalculatorPage,
  TileFixingRatesPage,
  ForProfessionalsPage,
  CityTileFixingPage,
} from './pages/TilesCraftsSubPages';
import {
  LaaldeenHomePage,
  LaaldeenAboutPage,
  LaaldeenServicesPage,
  LaaldeenGalleryPage,
  LaaldeenLeadershipPage,
  LaaldeenNewsPage,
  LaaldeenContactPage,
  SignInPage,
  LegalPage,
} from './pages/LaaldeenPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import type { UserRole } from './utils/apiClient';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '') return '/';
  return pathname.length > 1 && pathname.endsWith('/')
    ? pathname.slice(0, -1)
    : pathname;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  // Keep session token strictly in React memory (never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [authRole, setAuthRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const target = normalizePath(to);
    if (target !== window.location.pathname) {
      window.history.pushState({}, '', target);
    }
    setCurrentPath(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAuthSuccess = useCallback((token: string, email: string, role: UserRole) => {
    setAdminToken(token);
    setAdminEmail(email);
    setAuthRole(role);
  }, []);

  const handleSignOut = useCallback(() => {
    const wasAdmin = authRole === 'admin' || currentPath === '/admin' || currentPath === '/admin-login';
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    setAdminToken(null);
    setAdminEmail(null);
    setAuthRole(null);
    navigate(wasAdmin ? '/admin' : '/sign-in');
  }, [authRole, currentPath, navigate]);

  const isParentRoute =
    currentPath === '/laaldeen' ||
    currentPath === '/about' ||
    currentPath === '/services' ||
    currentPath.startsWith('/services/') ||
    currentPath === '/projects' ||
    currentPath === '/gallery' ||
    currentPath === '/leadership' ||
    currentPath === '/blog' ||
    currentPath === '/contact' ||
    currentPath === '/estimate' ||
    currentPath === '/sign-in' ||
    currentPath === '/admin' ||
    currentPath === '/admin-login' ||
    currentPath === '/portal' ||
    currentPath === '/privacy' ||
    currentPath === '/terms';

  const isLaaldeenHome = currentPath === '/laaldeen';

  const renderPage = () => {
    if (currentPath === '/' || currentPath === '/tiles-crafts') {
      return <TilesCraftsHomePage onNavigate={navigate} />;
    }
    if (currentPath === '/tiles-crafts/services') {
      return <TilesCraftsServicesPage onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/tiles-crafts/services/')) {
      const slug = currentPath.replace('/tiles-crafts/services/', '');
      return <TilesCraftsServiceDetailPage slug={slug} onNavigate={navigate} />;
    }
    if (currentPath === '/tiles-crafts/tiles') {
      return <TilesCollectionPage onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/tiles-crafts/tiles/')) {
      const slug = currentPath.replace('/tiles-crafts/tiles/', '');
      return <TileDetailPage slug={slug} onNavigate={navigate} />;
    }
    if (currentPath === '/tiles-crafts/projects') {
      return <TilesCraftsProjectsPage onNavigate={navigate} />;
    }
    if (currentPath === '/tiles-crafts/process') {
      return <TilesCraftsProcessPage onNavigate={navigate} />;
    }
    if (currentPath === '/tiles-crafts/about') {
      return <TilesCraftsAboutPage onNavigate={navigate} />;
    }
    if (currentPath === '/tiles-crafts/team') {
      return <TilesCraftsTeamPage onNavigate={navigate} />;
    }
    if (currentPath === '/tiles-crafts/contact') {
      return <TilesCraftsContactPage />;
    }
    if (currentPath === '/tiles-crafts/book-survey') {
      return <TilesCraftsBookSurveyPage />;
    }
    if (currentPath === '/tiles-crafts/tile-calculator') {
      return <TileCalculatorPage onNavigate={navigate} />;
    }
    if (currentPath === '/tiles-crafts/tile-fixing-rates') {
      return <TileFixingRatesPage />;
    }
    if (currentPath === '/tiles-crafts/for-professionals') {
      return <ForProfessionalsPage />;
    }
    if (currentPath.startsWith('/tiles-crafts/tile-fixing/')) {
      const city = currentPath.replace('/tiles-crafts/tile-fixing/', '');
      return <CityTileFixingPage citySlug={city} />;
    }

    // Parent brand routes
    if (currentPath === '/laaldeen') {
      return <LaaldeenHomePage onNavigate={navigate} />;
    }
    if (currentPath === '/about') {
      return <LaaldeenAboutPage onNavigate={navigate} />;
    }
    if (currentPath === '/services' || currentPath.startsWith('/services/')) {
      return <LaaldeenServicesPage onNavigate={navigate} />;
    }
    if (currentPath === '/projects') {
      return <TilesCraftsProjectsPage onNavigate={navigate} />;
    }
    if (currentPath === '/gallery') {
      return <LaaldeenGalleryPage />;
    }
    if (currentPath === '/leadership') {
      return <LaaldeenLeadershipPage />;
    }
    if (currentPath === '/blog') {
      return <LaaldeenNewsPage />;
    }
    if (currentPath === '/contact') {
      return <LaaldeenContactPage title="Contact LAALDEEN & SON'S" />;
    }
    if (currentPath === '/estimate') {
      return <LaaldeenContactPage title="Book a Site Survey" />;
    }
    if (currentPath === '/sign-in') {
      return (
        <SignInPage
          onNavigate={navigate}
          adminToken={adminToken}
          authRole={authRole}
          onAuthSuccess={handleAuthSuccess}
        />
      );
    }
    if (currentPath === '/admin' || currentPath === '/admin-login') {
      return (
        <AdminDashboardPage
          portalMode="admin"
          token={adminToken}
          adminEmail={adminEmail}
          role={authRole}
          onAuthSuccess={handleAuthSuccess}
          onSignOut={handleSignOut}
          onNavigate={navigate}
        />
      );
    }
    if (currentPath === '/portal') {
      return (
        <AdminDashboardPage
          portalMode="client"
          token={adminToken}
          adminEmail={adminEmail}
          role={authRole}
          onAuthSuccess={handleAuthSuccess}
          onSignOut={handleSignOut}
          onNavigate={navigate}
        />
      );
    }
    if (currentPath === '/privacy') {
      return <LegalPage mode="privacy" />;
    }
    if (currentPath === '/terms') {
      return <LegalPage mode="terms" />;
    }

    return <TilesCraftsHomePage onNavigate={navigate} />;
  };

  const isUtilityPortalRoute =
    currentPath === '/admin' ||
    currentPath === '/admin-login' ||
    currentPath === '/portal' ||
    currentPath === '/sign-in';

  return (
    <SiteContentProvider>
      <div className="min-h-screen flex flex-col relative bg-[#FCFBF9] text-[#271316]">
        {!isUtilityPortalRoute && <ArchitecturalBg3D />}
        <SiteHeader
          currentPath={currentPath}
          onNavigate={navigate}
          showSubBrandBar={!isParentRoute}
          overlayParentHeader={isLaaldeenHome}
        />
        <main className="flex-1">{renderPage()}</main>
        <SiteFooter
          variant={isParentRoute ? 'laaldeen' : 'tiles-crafts'}
          onNavigate={navigate}
        />
      </div>
    </SiteContentProvider>
  );
}
