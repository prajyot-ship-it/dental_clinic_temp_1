export type ActiveView =
  | 'splash'
  | 'front-desk'
  | 'booking'
  | 'doctor'
  | 'care'
  | 'pricing'
  | 'rooms'
  | 'dashboard';

export type CareTab = 'day' | 'work' | 'cases' | 'notes' | 'rooms' | 'house';

export type WorkCategory = 'ALL' | 'JOINT' | 'REBUILD' | 'SMILE' | 'TEETH' | 'MOVE';

export type RoomId =
  | 'waiting-area'
  | 'corridor'
  | 'treatment-room'
  | 'the-lab'
  | 'surgery-room';

export type BookingReason =
  | 'Consultation'
  | 'Dental implants'
  | 'Smile makeover'
  | 'Checkup'
  | "Something's wrong"
  | 'TeleVisit'
  | 'Other';

export interface FrontDeskState {
  activeView: ActiveView;
  isMenuOpen: boolean;
  activeCareTab: CareTab;
  activeRoom: RoomId;
  preselectedReason: BookingReason;
  tanyaCaption: string | null;
  tanyaSuggestedView: ActiveView | null;
  isAudioUnlocked: boolean;
}
