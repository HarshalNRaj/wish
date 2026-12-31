export interface LetterParagraph {
  text: string;
  bold?: boolean;
  highlight?: boolean;
  signature?: boolean;
  lines?: string[];
}

export interface FriendStarPosition {
  x: number; // percentage 0-100 inside constellation canvas
  y: number; // percentage 0-100 inside constellation canvas
}

export interface FriendSummary {
  id: string;
  name: string;
  from: string;
  relationship: string;
  starLabel: string;
  constellationOrder: number;
  position: FriendStarPosition;
  isFeatured?: boolean;
  isPlaceholder?: boolean;
  theme: 'academic' | 'classic';
  photoUrl: string | null;
  photoCaption: string;
  envelopeTitle: string;
  headline: string;
  subtitle: string;
  finalQuote: string;
  hasLetter: boolean;
  unlocked: boolean;
}

export interface FriendProfile extends FriendSummary {
  letter: LetterParagraph[];
  rollNote?: string;
}

export interface LockedStar {
  id: string;
  constellationOrder: number;
  position: FriendStarPosition;
  starLabel: string;
  unlocked: false;
}

export interface CapsuleStatus {
  isUnlocked: boolean;
  isMidnightReached: boolean;
  isPreviewUnlocked: boolean;
  serverTime: string;
  unlockAt: string;
}
