/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence } from 'motion/react';
import { FrontDeskProvider, useFrontDesk } from './state/FrontDeskContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MediaStage } from './components/stage/MediaStage';
import { SplashScreen } from './components/stage/SplashScreen';
import { TopBar } from './components/chrome/TopBar';
import { HeroTypography } from './components/chrome/HeroTypography';
import { BottomFooter } from './components/chrome/BottomFooter';
import { MenuOverlay } from './views/MenuOverlay';
import { BookingSheet } from './views/BookingSheet';
import { DoctorSheet } from './views/DoctorSheet';
import { CareFlowSheet } from './views/CareFlowSheet';
import { PricingSheet } from './views/PricingSheet';
import { RoomsGallery } from './views/RoomsGallery';
import { DoctorDashboardView } from './views/DoctorDashboardView';

function ProtectedFrontDeskShell() {
  const { state } = useFrontDesk();
  const { user, profileReady } = useAuth();

  // Require login right at the entrance before any Front Desk or Dashboard view is accessible
  const isAuthenticated = Boolean(user && profileReady);
  const isAuthGateActive = !isAuthenticated || state.activeView === 'splash';

  const isFrontDeskVisible =
    isAuthenticated && state.activeView === 'front-desk' && !state.isMenuOpen;

  return (
    <main
      id="front-desk"
      data-view={isAuthGateActive ? 'splash' : state.activeView}
      data-menu={state.isMenuOpen ? 'open' : 'closed'}
      className="relative h-[100dvh] w-full overflow-hidden select-none"
    >
      {/* Layer 0 & 10: Persistent Full-Viewport Media Stage & Contrast Vignette */}
      <MediaStage />

      {/* Layer 20: Front Desk Chrome (only visible after authentication) */}
      <div
        aria-hidden={!isFrontDeskVisible}
        className={`relative flex h-full w-full flex-col justify-between overflow-x-hidden overflow-y-auto transition-opacity duration-300 ${
          isFrontDeskVisible
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
        style={{ zIndex: 'var(--z-chrome)' }}
      >
        <TopBar />
        <HeroTypography />
        <BottomFooter />
      </div>

      {/* Layer 40: Spatial Overlay Sheets & Full-Screen Rooms Gallery (authenticated only) */}
      {isAuthenticated && (
        <AnimatePresence mode="wait">
          {state.activeView === 'booking' && <BookingSheet key="booking-sheet" />}
          {state.activeView === 'doctor' && <DoctorSheet key="doctor-sheet" />}
          {state.activeView === 'care' && <CareFlowSheet key="care-sheet" />}
          {state.activeView === 'pricing' && <PricingSheet key="pricing-sheet" />}
          {state.activeView === 'rooms' && <RoomsGallery key="rooms-gallery" />}
        </AnimatePresence>
      )}

      {/* Full-Screen Role-Protected Doctor Clinical Dashboard */}
      {isAuthenticated && state.activeView === 'dashboard' && <DoctorDashboardView />}

      {/* Layer 45: Entrance Authentication & Authorization Gate (replaces plain Enter splash) */}
      <SplashScreen forceGate={!isAuthenticated} />

      {/* Layer 50: Global Full-Screen Menu Overlay (authenticated only) */}
      {isAuthenticated && <MenuOverlay />}
    </main>
  );
}

function AppWithAuth() {
  const { clinic } = useFrontDesk();
  return (
    <AuthProvider
      clinicId={clinic.id}
      defaultSpecialty={clinic.doctor.specialtyBadge}
    >
      <ProtectedFrontDeskShell />
    </AuthProvider>
  );
}

export default function App() {
  return (
    <FrontDeskProvider>
      <AppWithAuth />
    </FrontDeskProvider>
  );
}
