export type GameScreen = 'START' | 'STUDIO';

export type GameMode = 'FREE' | 'CHALLENGE';

export type ChallengeStatus =
  | 'PLAYING'
  | 'PAUSED'
  | 'LIFE_LOST'
  | 'LEVEL_COMPLETE'
  | 'ALL_COMPLETE'
  | 'GAME_OVER';

export type ToolType = 'brush' | 'pencil' | 'eraser';

export type BrushSizePreset = 'small' | 'medium' | 'large';

export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
  isLight?: boolean;
}

export interface ChallengeLevel {
  level: number;
  title: string;
  shortTitle: string;
  prompt: string;
  tip: string;
  difficultyLabel: string;
  referenceImage: string;
  guideId: 'flower' | 'butterfly' | 'landscape';
  minColors: number;
  minCoveragePercent: number;
  minStrokes: number;
  congratsTitle: string;
  congratsMessage: string;
  suggestedColors: string[];
}

export interface CanvasProgressMetrics {
  strokeCount: number;
  colorsUsed: string[];
  coveragePercent: number;
  canUndo: boolean;
  canRedo: boolean;
}

export interface CompletedArtwork {
  level: number;
  title: string;
  dataUrl: string;
}
