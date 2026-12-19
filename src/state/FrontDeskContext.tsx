import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import type { ClinicConfig } from '../types/clinic';
import type {
  ActiveView,
  BookingReason,
  CareTab,
  FrontDeskState,
  RoomId,
} from '../types/navigation';
import {
  createInitialFrontDeskState,
  frontDeskReducer,
  hashToView,
  viewToHash,
} from '../utils/frontDeskReducer';
import { resolveClinicConfig } from '../config/resolveClinic';
import { useTanyaVoice, type TanyaVoiceController } from '../hooks/useTanyaVoice';

interface FrontDeskContextValue {
  clinic: ClinicConfig;
  state: FrontDeskState;
  voice: TanyaVoiceController;
  tanyaInputRef: React.RefObject<HTMLInputElement | null>;
  enterSuite: () => void;
  openView: (
    view: ActiveView,
    options?: {
      caption?: string | null;
      careTab?: CareTab;
      room?: RoomId;
      reason?: BookingReason;
    }
  ) => void;
  openTeleVisit: () => void;
  openTeleChat: () => void;
  setMenuOpen: (isOpen: boolean) => void;
  setCareTab: (tab: CareTab) => void;
  setRoom: (room: RoomId) => void;
  setCaption: (
    caption: string | null,
    suggestedView?: ActiveView | null,
    options?: { speak?: boolean }
  ) => void;
  returnToFrontDesk: () => void;
}

const FrontDeskContext = createContext<FrontDeskContextValue | null>(null);

export function FrontDeskProvider({ children }: { children: React.ReactNode }) {
  const clinic = useMemo(() => {
    if (typeof window === 'undefined') return resolveClinicConfig('');
    return resolveClinicConfig(window.location.search);
  }, []);

  const initialAutostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return true;
    return hashToView(window.location.hash) !== null;
  }, []);

  const [state, dispatch] = useReducer(
    frontDeskReducer,
    initialAutostart,
    (autostart) => {
      const base = createInitialFrontDeskState(autostart);
      if (typeof window !== 'undefined') {
        const fromHash = hashToView(window.location.hash);
        if (fromHash) {
          return { ...base, activeView: fromHash, isAudioUnlocked: true };
        }
      }
      return base;
    }
  );

  const voice = useTanyaVoice();
  const tanyaInputRef = useRef<HTMLInputElement | null>(null);

  // Sync document title to active clinic config
  useEffect(() => {
    document.title = `${clinic.brand.name} — Front Desk`;
  }, [clinic.brand.name]);

  // Sync view to URL hash for natural Back-button navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (state.activeView === 'splash') return;
    const nextHash = viewToHash(state.activeView);
    if (window.location.hash !== nextHash) {
      const targetUrl = nextHash || window.location.pathname + window.location.search;
      window.history.replaceState(null, '', targetUrl);
    }
  }, [state.activeView]);

  // Global Escape handler (closes Menu first, then active overlay)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dispatch({ type: 'ESCAPE_PRESS' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const enterSuite = useCallback(() => {
    dispatch({
      type: 'ENTER_SUITE',
      welcomeCaption: clinic.tanya.welcomeCaption,
    });
    voice.speak(clinic.tanya.welcomeCaption);
  }, [clinic.tanya.welcomeCaption, voice]);

  const openView = useCallback(
    (
      view: ActiveView,
      options?: {
        caption?: string | null;
        careTab?: CareTab;
        room?: RoomId;
        reason?: BookingReason;
      }
    ) => {
      const defaultCaptions: Partial<Record<ActiveView, string>> = {
        booking: clinic.tanya.captionsByAction.booking,
        doctor: clinic.tanya.captionsByAction.doctor,
        care: clinic.tanya.captionsByAction.care,
        pricing: clinic.tanya.captionsByAction.pricing,
        rooms: clinic.tanya.captionsByAction.rooms,
      };
      const resolvedCaption =
        options?.caption !== undefined ? options.caption : defaultCaptions[view];

      dispatch({
        type: 'OPEN_VIEW',
        view,
        caption: resolvedCaption,
        careTab: options?.careTab,
        room: options?.room,
        reason: options?.reason,
      });

      if (resolvedCaption) {
        voice.speak(resolvedCaption);
      }
    },
    [clinic.tanya.captionsByAction, voice]
  );

  const openTeleVisit = useCallback(() => {
    dispatch({
      type: 'OPEN_TELEVISIT',
      caption: clinic.tanya.captionsByAction.televisit,
    });
    voice.speak(clinic.tanya.captionsByAction.televisit);
  }, [clinic.tanya.captionsByAction.televisit, voice]);

  const openTeleChat = useCallback(() => {
    dispatch({
      type: 'OPEN_TELECHAT',
      caption: clinic.tanya.captionsByAction.telechat,
    });
    voice.speak(clinic.tanya.captionsByAction.telechat);
    window.setTimeout(() => {
      tanyaInputRef.current?.focus();
    }, 60);
  }, [clinic.tanya.captionsByAction.telechat, voice]);

  const setMenuOpen = useCallback((isOpen: boolean) => {
    dispatch({ type: 'SET_MENU_OPEN', isOpen });
  }, []);

  const setCareTab = useCallback((tab: CareTab) => {
    dispatch({ type: 'SET_CARE_TAB', tab });
  }, []);

  const setRoom = useCallback((room: RoomId) => {
    dispatch({ type: 'SET_ROOM', room });
  }, []);

  const setCaption = useCallback(
    (
      caption: string | null,
      suggestedView: ActiveView | null = null,
      options?: { speak?: boolean }
    ) => {
      dispatch({ type: 'SET_CAPTION', caption, suggestedView });
      if (caption && options?.speak !== false) {
        voice.speak(caption);
      }
    },
    [voice]
  );

  const returnToFrontDesk = useCallback(() => {
    dispatch({ type: 'RETURN_FRONT_DESK' });
  }, []);

  const value = useMemo<FrontDeskContextValue>(
    () => ({
      clinic,
      state,
      voice,
      tanyaInputRef,
      enterSuite,
      openView,
      openTeleVisit,
      openTeleChat,
      setMenuOpen,
      setCareTab,
      setRoom,
      setCaption,
      returnToFrontDesk,
    }),
    [
      clinic,
      state,
      voice,
      enterSuite,
      openView,
      openTeleVisit,
      openTeleChat,
      setMenuOpen,
      setCareTab,
      setRoom,
      setCaption,
      returnToFrontDesk,
    ]
  );

  return <FrontDeskContext.Provider value={value}>{children}</FrontDeskContext.Provider>;
}

export function useFrontDesk(): FrontDeskContextValue {
  const ctx = useContext(FrontDeskContext);
  if (!ctx) {
    throw new Error('useFrontDesk must be used inside FrontDeskProvider');
  }
  return ctx;
}
