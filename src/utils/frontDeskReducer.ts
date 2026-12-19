import type {
  ActiveView,
  BookingReason,
  CareTab,
  FrontDeskState,
  RoomId,
} from '../types/navigation';

export type FrontDeskAction =
  | { type: 'ENTER_SUITE'; welcomeCaption: string }
  | {
      type: 'OPEN_VIEW';
      view: ActiveView;
      caption?: string | null;
      careTab?: CareTab;
      room?: RoomId;
      reason?: BookingReason;
    }
  | { type: 'OPEN_TELEVISIT'; caption: string }
  | { type: 'OPEN_TELECHAT'; caption: string }
  | { type: 'SET_MENU_OPEN'; isOpen: boolean }
  | { type: 'SET_CARE_TAB'; tab: CareTab }
  | { type: 'SET_ROOM'; room: RoomId }
  | { type: 'SET_CAPTION'; caption: string | null; suggestedView?: ActiveView | null }
  | { type: 'RETURN_FRONT_DESK' }
  | { type: 'ESCAPE_PRESS' };

export function createInitialFrontDeskState(autostart = false): FrontDeskState {
  return {
    activeView: autostart ? 'front-desk' : 'splash',
    isMenuOpen: false,
    activeCareTab: 'day',
    activeRoom: 'waiting-area',
    preselectedReason: 'Consultation',
    tanyaCaption: null,
    tanyaSuggestedView: null,
    isAudioUnlocked: autostart,
  };
}

export function frontDeskReducer(
  state: FrontDeskState,
  action: FrontDeskAction
): FrontDeskState {
  switch (action.type) {
    case 'ENTER_SUITE':
      return {
        ...state,
        activeView: 'front-desk',
        isMenuOpen: false,
        isAudioUnlocked: true,
        tanyaCaption: action.welcomeCaption,
        tanyaSuggestedView: null,
      };

    case 'OPEN_VIEW':
      return {
        ...state,
        activeView: action.view,
        isMenuOpen: false,
        activeCareTab: action.careTab ?? state.activeCareTab,
        activeRoom: action.room ?? state.activeRoom,
        preselectedReason: action.reason ?? (action.view === 'booking' ? 'Consultation' : state.preselectedReason),
        tanyaCaption: action.caption !== undefined ? action.caption : state.tanyaCaption,
        tanyaSuggestedView: null,
      };

    case 'OPEN_TELEVISIT':
      return {
        ...state,
        activeView: 'booking',
        isMenuOpen: false,
        preselectedReason: 'TeleVisit',
        tanyaCaption: action.caption,
        tanyaSuggestedView: null,
      };

    case 'OPEN_TELECHAT':
      return {
        ...state,
        activeView: state.activeView === 'splash' ? 'front-desk' : 'front-desk',
        isMenuOpen: false,
        tanyaCaption: action.caption,
        tanyaSuggestedView: null,
      };

    case 'SET_MENU_OPEN':
      return {
        ...state,
        isMenuOpen: action.isOpen,
      };

    case 'SET_CARE_TAB':
      return {
        ...state,
        activeCareTab: action.tab,
      };

    case 'SET_ROOM':
      return {
        ...state,
        activeRoom: action.room,
      };

    case 'SET_CAPTION':
      return {
        ...state,
        tanyaCaption: action.caption,
        tanyaSuggestedView: action.suggestedView ?? null,
      };

    case 'RETURN_FRONT_DESK':
      return {
        ...state,
        activeView: 'front-desk',
        isMenuOpen: false,
      };

    case 'ESCAPE_PRESS':
      if (state.isMenuOpen) {
        return { ...state, isMenuOpen: false };
      }
      if (state.activeView !== 'front-desk' && state.activeView !== 'splash') {
        return { ...state, activeView: 'front-desk' };
      }
      return state;

    default:
      return state;
  }
}

export function viewToHash(view: ActiveView): string {
  switch (view) {
    case 'booking':
      return '#onboard';
    case 'doctor':
      return '#doctor';
    case 'care':
      return '#flow';
    case 'pricing':
      return '#explore';
    case 'rooms':
      return '#gallery';
    case 'dashboard':
      return '#dashboard';
    default:
      return '';
  }
}

export function hashToView(hash: string): ActiveView | null {
  switch (hash.toLowerCase()) {
    case '#onboard':
    case '#visit':
      return 'booking';
    case '#doctor':
      return 'doctor';
    case '#flow':
    case '#care':
      return 'care';
    case '#explore':
    case '#pricing':
      return 'pricing';
    case '#gallery':
    case '#rooms':
    case '#tour':
      return 'rooms';
    case '#dashboard':
    case '#doctor-login':
    case '#portal':
      return 'dashboard';
    default:
      return null;
  }
}
