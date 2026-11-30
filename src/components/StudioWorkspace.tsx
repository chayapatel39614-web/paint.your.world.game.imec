import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Paintbrush,
  Pencil,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Home,
  Heart,
  Eye,
  EyeOff,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  X,
  Pipette,
  Trophy,
} from 'lucide-react';
import {
  BRUSH_SIZES,
  CHALLENGE_LEVELS,
  CHALLENGE_TIME_SECONDS,
  PALETTE_COLORS,
  POINTS_PER_CHALLENGE,
  STARTING_LIVES,
} from '../data/studioData';
import {
  BrushSizePreset,
  CanvasProgressMetrics,
  ChallengeStatus,
  CompletedArtwork,
  GameMode,
  ToolType,
} from '../types';
import { soundEngine } from '../utils/soundEffects';
import { PaintingCanvas, PaintingCanvasHandle } from './PaintingCanvas';
import { ConfettiCanvas } from './ConfettiCanvas';
import { ChallengeModals } from './ChallengeModals';

interface StudioWorkspaceProps {
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  onGoHome: () => void;
  highScore: number;
  onUpdateHighScore: (newScore: number) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  mode,
  onModeChange,
  onGoHome,
  highScore,
  onUpdateHighScore,
  soundEnabled,
  onToggleSound,
}) => {
  const canvasRef = useRef<PaintingCanvasHandle | null>(null);

  // Painting tool state
  const [tool, setTool] = useState<ToolType>('brush');
  const [color, setColor] = useState<string>(PALETTE_COLORS[4].hex); // Pastel-friendly Pink default
  const [customColor, setCustomColor] = useState<string>('#D946EF');
  const [brushSize, setBrushSize] = useState<BrushSizePreset>('medium');

  // Canvas metrics state
  const [metrics, setMetrics] = useState<CanvasProgressMetrics>({
    strokeCount: 0,
    colorsUsed: [],
    coveragePercent: 0,
    canUndo: false,
    canRedo: false,
  });

  // Challenge game state
  const [levelIndex, setLevelIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(STARTING_LIVES);
  const [timeLeft, setTimeLeft] = useState<number>(CHALLENGE_TIME_SECONDS);
  const [challengeStatus, setChallengeStatus] = useState<ChallengeStatus>('PLAYING');
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [latestArtworkUrl, setLatestArtworkUrl] = useState<string>('');
  const [completedArtworks, setCompletedArtworks] = useState<CompletedArtwork[]>([]);

  // Feedback & responsive UI state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mobileRefOpen, setMobileRefOpen] = useState<boolean>(false);
  const [refImageError, setRefImageError] = useState<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);

  const currentLevel = CHALLENGE_LEVELS[levelIndex] ?? CHALLENGE_LEVELS[0];

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Reset reference image error flag when level changes
  useEffect(() => {
    setRefImageError(false);
  }, [levelIndex]);

  // Reset challenge session when switching into CHALLENGE mode
  const resetChallengeSession = useCallback(() => {
    setLevelIndex(0);
    setScore(0);
    setLives(STARTING_LIVES);
    setTimeLeft(CHALLENGE_TIME_SECONDS);
    setChallengeStatus('PLAYING');
    setShowConfetti(false);
    setLatestArtworkUrl('');
    setCompletedArtworks([]);
    setShowGuide(true);
    setMobileRefOpen(false);
    canvasRef.current?.clear(false);
  }, []);

  useEffect(() => {
    if (mode === 'CHALLENGE') {
      resetChallengeSession();
    } else {
      setShowConfetti(false);
      setChallengeStatus('PLAYING');
    }
  }, [mode, resetChallengeSession]);

  // Countdown timer in Challenge Mode
  useEffect(() => {
    if (mode !== 'CHALLENGE' || challengeStatus !== 'PLAYING') return;

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        if (prev <= 11 && prev > 1) {
          soundEngine.playTickWarning();
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [mode, challengeStatus]);

  // Handle timer reaching zero -> lose a life or end game
  useEffect(() => {
    if (mode !== 'CHALLENGE' || challengeStatus !== 'PLAYING' || timeLeft > 0) {
      return;
    }

    soundEngine.playLifeLost();
    setLives((prevLives) => {
      const nextLives = Math.max(0, prevLives - 1);
      if (nextLives === 0) {
        setChallengeStatus('GAME_OVER');
      } else {
        setChallengeStatus('LIFE_LOST');
      }
      return nextLives;
    });
  }, [mode, challengeStatus, timeLeft]);

  // Toggle Pause/Resume
  const togglePause = useCallback(() => {
    if (mode !== 'CHALLENGE') return;
    setChallengeStatus((prev) => {
      if (prev === 'PLAYING') {
        soundEngine.playPauseToggle(true);
        return 'PAUSED';
      }
      if (prev === 'PAUSED') {
        soundEngine.playPauseToggle(false);
        return 'PLAYING';
      }
      return prev;
    });
  }, [mode]);

  // Keyboard shortcuts: Space for Pause/Resume in Challenge Mode, Ctrl+Z / Ctrl+Y for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (e.code === 'Space' && !isInput && mode === 'CHALLENGE') {
        if (challengeStatus === 'PLAYING' || challengeStatus === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const key = e.key.toLowerCase();
        if (key === 'z' && !e.shiftKey) {
          e.preventDefault();
          if (canvasRef.current?.undo()) {
            soundEngine.playUndoRedo(true);
          }
        } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
          e.preventDefault();
          if (canvasRef.current?.redo()) {
            soundEngine.playUndoRedo(false);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, challengeStatus, togglePause]);

  // Active colour name lookup
  const activeColorName = useMemo(() => {
    if (tool === 'eraser') return 'Eraser';
    const match = PALETTE_COLORS.find(
      (c) => c.hex.toLowerCase() === color.toLowerCase()
    );
    return match ? match.name : `Custom (${color.toUpperCase()})`;
  }, [color, tool]);

  // Progress computation for Challenge Mode
  const colorsProgress = metrics.colorsUsed.length;
  const colorGoalMet = colorsProgress >= currentLevel.minColors;
  const coverageRatio = Math.min(
    1,
    metrics.coveragePercent / currentLevel.minCoveragePercent
  );
  const strokesRatio = Math.min(1, metrics.strokeCount / currentLevel.minStrokes);
  const paintingProgressPercent = Math.round(
    Math.min(100, (coverageRatio * 0.65 + strokesRatio * 0.35) * 100)
  );
  const paintingGoalMet =
    metrics.coveragePercent >= currentLevel.minCoveragePercent &&
    metrics.strokeCount >= currentLevel.minStrokes;
  const readyToComplete = colorGoalMet && paintingGoalMet;

  // Tool & Palette Handlers
  const handleSelectColor = (hex: string, index: number) => {
    setColor(hex);
    if (tool === 'eraser') {
      setTool('brush');
    }
    soundEngine.playColorSelect(index);
  };

  const handleCustomColorChange = (hex: string) => {
    setCustomColor(hex);
    setColor(hex);
    if (tool === 'eraser') {
      setTool('brush');
    }
  };

  const handleSelectTool = (nextTool: ToolType) => {
    setTool(nextTool);
    soundEngine.playToolSelect();
  };

  const handleSelectSize = (nextSize: BrushSizePreset) => {
    setBrushSize(nextSize);
    soundEngine.playToolSelect();
  };

  const handleUndo = () => {
    if (canvasRef.current?.undo()) {
      soundEngine.playUndoRedo(true);
    }
  };

  const handleRedo = () => {
    if (canvasRef.current?.redo()) {
      soundEngine.playUndoRedo(false);
    }
  };

  const handleClearCanvas = () => {
    canvasRef.current?.clear(true);
    soundEngine.playClearCanvas();
    showToast('Canvas cleared — you can press Undo to restore it.');
  };

  const handleSavePng = () => {
    const suffix =
      mode === 'CHALLENGE'
        ? `level-${currentLevel.level}-${currentLevel.guideId}`
        : 'free-painting';
    canvasRef.current?.savePng(`paint-your-world-${suffix}.png`);
    soundEngine.playToolSelect();
    showToast('Painting saved as PNG!');
  };

  // Challenge completion handler
  const handleCompleteChallenge = () => {
    if (mode !== 'CHALLENGE' || challengeStatus !== 'PLAYING') return;

    if (!readyToComplete) {
      const missingParts: string[] = [];
      if (!colorGoalMet) {
        const needed = currentLevel.minColors - colorsProgress;
        missingParts.push(`use ${needed} more ${needed === 1 ? 'colour' : 'colours'}`);
      }
      if (!paintingGoalMet) {
        missingParts.push('paint a bit more of your picture');
      }
      showToast(`Almost there! Please ${missingParts.join(' and ')} to complete Level ${currentLevel.level}.`);
      soundEngine.playToolSelect();
      return;
    }

    const artworkUrl = canvasRef.current?.getDataUrl() ?? '';
    setLatestArtworkUrl(artworkUrl);
    setCompletedArtworks((prev) => [
      ...prev.filter((item) => item.level !== currentLevel.level),
      {
        level: currentLevel.level,
        title: currentLevel.shortTitle,
        dataUrl: artworkUrl,
      },
    ]);

    const nextScore = score + POINTS_PER_CHALLENGE;
    setScore(nextScore);
    onUpdateHighScore(nextScore);
    setMobileRefOpen(false);
    setShowConfetti(true);

    if (levelIndex + 1 >= CHALLENGE_LEVELS.length) {
      soundEngine.playGrandVictory();
      setChallengeStatus('ALL_COMPLETE');
    } else {
      soundEngine.playChallengeComplete();
      setChallengeStatus('LEVEL_COMPLETE');
    }
  };

  const handleNextLevel = () => {
    setShowConfetti(false);
    setLevelIndex((prev) => Math.min(CHALLENGE_LEVELS.length - 1, prev + 1));
    setTimeLeft(CHALLENGE_TIME_SECONDS);
    setChallengeStatus('PLAYING');
    setShowGuide(true);
    canvasRef.current?.clear(false);
    soundEngine.playToolSelect();
  };

  const handleRetryKeepCanvas = () => {
    setTimeLeft(CHALLENGE_TIME_SECONDS);
    setChallengeStatus('PLAYING');
    soundEngine.playPauseToggle(false);
  };

  const handleRetryClearCanvas = () => {
    canvasRef.current?.clear(false);
    setTimeLeft(CHALLENGE_TIME_SECONDS);
    setChallengeStatus('PLAYING');
    soundEngine.playPauseToggle(false);
  };

  const handleSaveLatestArtwork = () => {
    if (!latestArtworkUrl) {
      handleSavePng();
      return;
    }
    try {
      const link = document.createElement('a');
      link.download = `paint-your-world-level-${currentLevel.level}-${currentLevel.guideId}.png`;
      link.href = latestArtworkUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Artwork downloaded as PNG!');
    } catch {
      handleSavePng();
    }
  };

  const canvasDisabled = mode === 'CHALLENGE' && challengeStatus !== 'PLAYING';
  const isLowTime = mode === 'CHALLENGE' && timeLeft <= 15;

  const renderChallengePanelContent = () => (
    <div className="flex h-full flex-col gap-4">
      <div>
        <p className="text-xs font-semibold text-[#7E22CE]">
          Level {currentLevel.level} of {CHALLENGE_LEVELS.length} ·{' '}
          {currentLevel.difficultyLabel}
        </p>
        <h2
          className="mt-1 text-lg font-bold leading-snug text-[#231932]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {currentLevel.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#5F4E73]">
          {currentLevel.prompt}
        </p>
      </div>

      {/* Reference Illustration Card */}
      <div className="overflow-hidden rounded-2xl border border-[#EADCF7] bg-[#FAF7FD] p-2">
        <div className="flex items-center justify-between px-1 pb-1.5">
          <span className="text-xs font-semibold text-[#4C3A62]">
            Reference Picture
          </span>
          <button
            type="button"
            onClick={() => {
              setShowGuide((prev) => !prev);
              soundEngine.playToolSelect();
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#7E22CE] transition-colors hover:bg-[#F3E8FF] whitespace-nowrap"
          >
            {showGuide ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide Outline</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show Outline</span>
              </>
            )}
          </button>
        </div>

        <div className="overflow-hidden rounded-xl bg-white">
          {!refImageError ? (
            <img
              src={currentLevel.referenceImage}
              alt={`Reference illustration for ${currentLevel.title}`}
              referrerPolicy="no-referrer"
              onError={() => setRefImageError(true)}
              className="aspect-[4/3] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#FCE7F3] via-[#F3E8FF] to-[#FEF3C7] p-4 text-center">
              <ImageIcon className="h-7 w-7 text-[#7E22CE]" aria-hidden="true" />
              <p className="mt-1.5 text-xs font-semibold text-[#3B2654]">
                {currentLevel.shortTitle}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Live Progress Checklist */}
      <div className="space-y-3 rounded-2xl border border-[#EFE4FA] bg-[#FCF9FF] p-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#3B2654]">Challenge Goals</span>
          <span className="font-mono font-semibold text-[#7E22CE] tabular-nums">
            {readyToComplete ? 'Ready!' : `${paintingProgressPercent}%`}
          </span>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[#4C3A62]">
              <CheckCircle2
                className={`h-4 w-4 ${
                  colorGoalMet ? 'text-[#15803D]' : 'text-[#C4B5D9]'
                }`}
                aria-hidden="true"
              />
              <span>Colours used</span>
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                colorGoalMet ? 'text-[#15803D]' : 'text-[#5F4E73]'
              }`}
            >
              {colorsProgress}/{currentLevel.minColors}
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#4C3A62]">
                <CheckCircle2
                  className={`h-4 w-4 ${
                    paintingGoalMet ? 'text-[#15803D]' : 'text-[#C4B5D9]'
                  }`}
                  aria-hidden="true"
                />
                <span>Canvas painted</span>
              </span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  paintingGoalMet ? 'text-[#15803D]' : 'text-[#5F4E73]'
                }`}
              >
                {paintingProgressPercent}%
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EDE2F7]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F06292] via-[#9333EA] to-[#D4AF37] transition-all duration-200"
                style={{ width: `${paintingProgressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-[#6B5A80]">
          Suggested colours: {currentLevel.suggestedColors.join(', ')}.
        </p>
      </div>

      {/* Primary Complete Challenge Button */}
      <div className="mt-auto">
        <button
          type="button"
          onClick={handleCompleteChallenge}
          className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE] whitespace-nowrap ${
            readyToComplete
              ? 'bg-gradient-to-r from-[#7E22CE] via-[#9333EA] to-[#C026D3] text-white shadow-[0_12px_24px_-10px_rgba(126,34,206,0.6)] hover:brightness-105'
              : 'border border-[#DECBF2] bg-white text-[#5B4970] hover:bg-[#FAF5FF]'
          }`}
        >
          <Trophy className="h-4 w-4" aria-hidden="true" />
          <span>Complete Challenge (+{POINTS_PER_CHALLENGE})</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#FAF7FD] text-[#231932]">
      {/* Celebratory Confetti Overlay */}
      <ConfettiCanvas active={showConfetti} />

      {/* Top Studio Header Bar */}
      <header className="z-20 flex shrink-0 items-center justify-between gap-2 border-b border-[#EADCF7] bg-white px-3 py-2 sm:gap-4 sm:px-5 sm:py-2.5">
        {/* Left: Home & Studio Mode */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Return to Start Screen"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EADCF7] bg-[#FAF7FD] text-[#4C3A62] transition-colors hover:bg-[#F3E8FF] hover:text-[#6B21A8]"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </button>

          <span
            className="hidden truncate text-base font-bold tracking-tight text-[#231932] md:inline"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Paint Your World
          </span>

          {/* Mode Segmented Toggle */}
          <div
            className="flex items-center rounded-xl bg-[#F5EEFC] p-1"
            role="tablist"
            aria-label="Painting mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'FREE'}
              onClick={() => {
                if (mode !== 'FREE') {
                  soundEngine.playToolSelect();
                  onModeChange('FREE');
                }
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'FREE'
                  ? 'bg-white text-[#6B21A8] shadow-xs'
                  : 'text-[#6B5A80] hover:text-[#231932]'
              }`}
            >
              Free
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'CHALLENGE'}
              onClick={() => {
                if (mode !== 'CHALLENGE') {
                  soundEngine.playToolSelect();
                  onModeChange('CHALLENGE');
                }
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'CHALLENGE'
                  ? 'bg-white text-[#6B21A8] shadow-xs'
                  : 'text-[#6B5A80] hover:text-[#231932]'
              }`}
            >
              Challenge
            </button>
          </div>
        </div>

        {/* Center: Clean Unboxed Challenge HUD */}
        {mode === 'CHALLENGE' ? (
          <div
            className="flex items-center gap-2.5 overflow-x-auto text-xs sm:gap-4 sm:text-sm"
            aria-live="polite"
          >
            <div className="flex items-center gap-1 whitespace-nowrap">
              <span className="hidden text-[#6B5A80] sm:inline">Level</span>
              <span className="font-mono font-bold text-[#6B21A8] tabular-nums">
                {currentLevel.level}/{CHALLENGE_LEVELS.length}
              </span>
            </div>

            <span className="text-[#DECBF2]" aria-hidden="true">
              ·
            </span>

            <div className="flex items-center gap-1 whitespace-nowrap">
              <span className="text-[#6B5A80]">Score</span>
              <span className="font-mono font-bold text-[#231932] tabular-nums">
                {score}
              </span>
            </div>

            <span className="hidden text-[#DECBF2] md:inline" aria-hidden="true">
              ·
            </span>

            <div className="hidden items-center gap-1 whitespace-nowrap md:flex">
              <span className="text-[#6B5A80]">Best</span>
              <span className="font-mono font-bold text-[#B4830E] tabular-nums">
                {highScore}
              </span>
            </div>

            <span className="text-[#DECBF2]" aria-hidden="true">
              ·
            </span>

            {/* Lives */}
            <div
              className="flex items-center gap-1 whitespace-nowrap"
              aria-label={`Lives remaining: ${lives} of ${STARTING_LIVES}`}
            >
              <span className="flex items-center gap-0.5">
                {Array.from({ length: STARTING_LIVES }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`h-4 w-4 transition-transform ${
                      idx < lives
                        ? 'fill-[#EC4899] text-[#EC4899]'
                        : 'fill-transparent text-[#DECBF2]'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </span>
              <span className="hidden font-mono text-xs font-semibold text-[#5F4E73] tabular-nums sm:inline">
                {lives}/{STARTING_LIVES}
              </span>
            </div>

            <span className="text-[#DECBF2]" aria-hidden="true">
              ·
            </span>

            {/* Timer */}
            <div
              className={`flex items-center gap-1 font-mono font-bold tabular-nums whitespace-nowrap ${
                isLowTime ? 'text-[#BE123C]' : 'text-[#231932]'
              }`}
              aria-label={`Time remaining: ${timeLeft} seconds`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatTimer(timeLeft)}</span>
              {isLowTime && (
                <span className="hidden font-sans text-[11px] font-semibold text-[#BE123C] xl:inline">
                  Low Time
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="hidden items-center gap-2 text-xs text-[#6B5A80] sm:flex">
            <span>Free Painting Studio</span>
            <span aria-hidden="true">·</span>
            <span>
              Best Challenge Score:{' '}
              <strong className="font-mono text-[#B4830E] tabular-nums">
                {highScore} pts
              </strong>
            </span>
          </div>
        )}

        {/* Right: Challenge Pause/Restart & Sound Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {mode === 'CHALLENGE' && (
            <>
              <button
                type="button"
                onClick={togglePause}
                disabled={
                  challengeStatus !== 'PLAYING' && challengeStatus !== 'PAUSED'
                }
                title="Pause or Resume (Space bar)"
                aria-label={
                  challengeStatus === 'PAUSED' ? 'Resume game' : 'Pause game'
                }
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#EADCF7] bg-[#FAF7FD] px-2.5 text-xs font-semibold text-[#3B2654] transition-colors hover:bg-[#F3E8FF] disabled:opacity-45 sm:px-3 whitespace-nowrap"
              >
                {challengeStatus === 'PAUSED' ? (
                  <>
                    <Play className="h-4 w-4 fill-current text-[#7E22CE]" aria-hidden="true" />
                    <span className="hidden sm:inline">Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-4 w-4 text-[#7E22CE]" aria-hidden="true" />
                    <span className="hidden sm:inline">Pause</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playToolSelect();
                  resetChallengeSession();
                }}
                title="Restart Challenge"
                aria-label="Restart Challenge"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#EADCF7] bg-white px-2.5 text-xs font-semibold text-[#3B2654] transition-colors hover:bg-[#FAF7FD] sm:px-3 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span className="hidden md:inline">Restart</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#EADCF7] bg-white text-[#4C3A62] transition-colors hover:bg-[#FAF7FD]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#7E22CE]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#9A89B0]" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Challenge Strip (compact single line, lg:hidden) */}
      {mode === 'CHALLENGE' && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#EFE4FA] bg-[#FCF9FF] px-3 py-1.5 lg:hidden">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#3B2654]">
              L{currentLevel.level}: {currentLevel.shortTitle}
              <span className="ml-2 font-mono font-normal text-[#7E22CE] tabular-nums">
                {colorsProgress}/{currentLevel.minColors} colours · {paintingProgressPercent}%
              </span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMobileRefOpen(true)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E5D5F5] bg-white px-2.5 text-xs font-semibold text-[#6B21A8] whitespace-nowrap"
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Guide</span>
            </button>
            <button
              type="button"
              onClick={handleCompleteChallenge}
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-bold whitespace-nowrap ${
                readyToComplete
                  ? 'bg-[#7E22CE] text-white shadow-xs'
                  : 'border border-[#DECBF2] bg-white text-[#5F4E73]'
              }`}
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Done</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Studio Body */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        {/* Desktop Left Studio Tool Rail */}
        <aside className="hidden w-[212px] shrink-0 flex-col gap-5 overflow-y-auto border-r border-[#EADCF7] bg-white p-4 lg:flex">
          {/* Drawing Tools */}
          <div>
            <h3 className="text-xs font-semibold text-[#6B5A80]">Drawing Tools</h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2">
              {(
                [
                  { id: 'brush', label: 'Paint Brush', Icon: Paintbrush },
                  { id: 'pencil', label: 'Pencil', Icon: Pencil },
                  { id: 'eraser', label: 'Eraser', Icon: Eraser },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = tool === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTool(id)}
                    aria-pressed={active}
                    className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-150 whitespace-nowrap ${
                      active
                        ? 'bg-[#7E22CE] text-white shadow-sm'
                        : 'border border-[#EFE4FA] bg-[#FAF7FD] text-[#3B2654] hover:border-[#D9C0F2] hover:bg-[#F5ECFD]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brush Sizes */}
          <div>
            <h3 className="text-xs font-semibold text-[#6B5A80]">Brush Size</h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2">
              {(['small', 'medium', 'large'] as BrushSizePreset[]).map((preset) => {
                const cfg = BRUSH_SIZES[preset];
                const active = brushSize === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectSize(preset)}
                    aria-pressed={active}
                    className={`flex min-h-[42px] items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                      active
                        ? 'border-2 border-[#7E22CE] bg-[#F7EEFF] font-semibold text-[#6B21A8]'
                        : 'border border-[#EFE4FA] bg-white text-[#4C3A62] hover:bg-[#FAF7FD]'
                    }`}
                  >
                    <span>{cfg.label} Brush</span>
                    <span
                      className="inline-block rounded-full"
                      style={{
                        width: cfg.dotPx,
                        height: cfg.dotPx,
                        backgroundColor: active ? '#7E22CE' : '#9B89B3',
                      }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Canvas Actions */}
          <div className="mt-auto border-t border-[#F1E7FA] pt-4">
            <h3 className="text-xs font-semibold text-[#6B5A80]">Canvas Actions</h3>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!metrics.canUndo || canvasDisabled}
                title="Undo (Ctrl+Z)"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#EADCF7] bg-[#FAF7FD] px-2.5 py-2 text-xs font-semibold text-[#3B2654] transition-colors hover:bg-[#F3E8FF] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                <Undo2 className="h-4 w-4" aria-hidden="true" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={!metrics.canRedo || canvasDisabled}
                title="Redo (Ctrl+Y)"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#EADCF7] bg-[#FAF7FD] px-2.5 py-2 text-xs font-semibold text-[#3B2654] transition-colors hover:bg-[#F3E8FF] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                <Redo2 className="h-4 w-4" aria-hidden="true" />
                <span>Redo</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleClearCanvas}
              disabled={canvasDisabled}
              className="mt-2 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-[#FBCFE8] bg-[#FFF5F9] px-3 py-2 text-xs font-semibold text-[#BE185D] transition-colors hover:bg-[#FCE7F3] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear Canvas</span>
            </button>

            <button
              type="button"
              onClick={handleSavePng}
              className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5C97B] bg-[#FEF9E7] px-3 py-2 text-xs font-semibold text-[#8A660D] transition-colors hover:bg-[#FEF3C7] whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Save as PNG</span>
            </button>
          </div>
        </aside>

        {/* Center Stage: Canvas + Bottom Palette Dock */}
        <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#F5EEFA]/65">
          {/* Gentle Toast Notification */}
          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute top-3 left-1/2 z-30 -translate-x-1/2 rounded-xl border border-[#DECBF2] bg-white/95 px-4 py-2 text-xs font-semibold text-[#4C1D95] shadow-md backdrop-blur-xs"
            >
              {toastMessage}
            </div>
          )}

          {/* White Digital Painting Canvas Container */}
          <div className="min-h-0 flex-1 overflow-hidden p-2 sm:p-4">
            <PaintingCanvas
              ref={canvasRef}
              tool={tool}
              color={color}
              brushSize={brushSize}
              disabled={canvasDisabled}
              guideId={mode === 'CHALLENGE' ? currentLevel.guideId : null}
              showGuide={mode === 'CHALLENGE' && showGuide}
              onMetricsChange={setMetrics}
            />
          </div>

          {/* Mobile & Tablet Compact Tool Row (visible below lg) */}
          <div className="flex shrink-0 items-center justify-between gap-2 overflow-x-auto border-t border-[#EADCF7] bg-white px-3 py-2 lg:hidden">
            {/* Tools */}
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'brush', label: 'Brush', Icon: Paintbrush },
                  { id: 'pencil', label: 'Pencil', Icon: Pencil },
                  { id: 'eraser', label: 'Eraser', Icon: Eraser },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = tool === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTool(id)}
                    aria-label={label}
                    aria-pressed={active}
                    className={`inline-flex h-10 items-center gap-1 rounded-xl px-2.5 text-xs font-semibold whitespace-nowrap ${
                      active
                        ? 'bg-[#7E22CE] text-white'
                        : 'border border-[#EFE4FA] bg-[#FAF7FD] text-[#3B2654]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Sizes */}
            <div className="flex items-center gap-1 border-x border-[#EFE4FA] px-2">
              {(['small', 'medium', 'large'] as BrushSizePreset[]).map((preset) => {
                const cfg = BRUSH_SIZES[preset];
                const active = brushSize === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectSize(preset)}
                    aria-label={`${cfg.label} brush`}
                    aria-pressed={active}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      active
                        ? 'border-2 border-[#7E22CE] bg-[#F7EEFF]'
                        : 'border border-[#EFE4FA] bg-white'
                    }`}
                  >
                    <span
                      className="rounded-full"
                      style={{
                        width: cfg.dotPx,
                        height: cfg.dotPx,
                        backgroundColor: active ? '#7E22CE' : '#7C6A94',
                      }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!metrics.canUndo || canvasDisabled}
                aria-label="Undo"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EADCF7] bg-[#FAF7FD] text-[#3B2654] disabled:opacity-40"
              >
                <Undo2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={!metrics.canRedo || canvasDisabled}
                aria-label="Redo"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EADCF7] bg-[#FAF7FD] text-[#3B2654] disabled:opacity-40"
              >
                <Redo2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleClearCanvas}
                disabled={canvasDisabled}
                aria-label="Clear Canvas"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FBCFE8] bg-[#FFF5F9] text-[#BE185D] disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleSavePng}
                aria-label="Save Painting as PNG"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5C97B] bg-[#FEF9E7] text-[#8A660D]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bottom Colour Palette Bar (16 Studio Colours + Custom Picker) */}
          <section
            aria-label="Colour palette"
            className="shrink-0 border-t border-[#EADCF7] bg-white px-3 py-2.5 sm:px-5 sm:py-3"
          >
            <div className="mx-auto flex max-w-5xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              {/* Active Swatch Label (Desktop) */}
              <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
                <span
                  className="h-7 w-7 rounded-lg border border-[#D8C5EC] shadow-inner"
                  style={{
                    backgroundColor: tool === 'eraser' ? '#FFFFFF' : color,
                  }}
                  aria-hidden="true"
                />
                <div className="leading-tight">
                  <p className="text-[11px] text-[#7A6891]">Active Colour</p>
                  <p className="text-xs font-semibold text-[#231932]">
                    {activeColorName}
                  </p>
                </div>
              </div>

              {/* 16 Named Colours + Custom Picker */}
              <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                {PALETTE_COLORS.map((swatch, idx) => {
                  const isSelected =
                    tool !== 'eraser' &&
                    color.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => handleSelectColor(swatch.hex, idx)}
                      title={swatch.name}
                      aria-label={`Select ${swatch.name}`}
                      aria-pressed={isSelected}
                      className={`relative h-8 w-8 rounded-full transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE] sm:h-9 sm:w-9 ${
                        isSelected
                          ? 'scale-110 ring-2 ring-[#7E22CE] ring-offset-2'
                          : swatch.isLight
                            ? 'border border-[#D8C5EC]'
                            : 'border border-black/10'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}

                {/* Custom Colour Picker */}
                <label
                  title="Pick any custom colour"
                  className={`relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition-colors sm:h-9 ${
                    tool !== 'eraser' &&
                    !PALETTE_COLORS.some(
                      (c) => c.hex.toLowerCase() === color.toLowerCase()
                    )
                      ? 'border-[#7E22CE] bg-[#F7EEFF] text-[#6B21A8]'
                      : 'border-[#DFCEF2] bg-[#FAF7FD] text-[#4C3A62] hover:bg-[#F3E8FF]'
                  }`}
                >
                  <span
                    className="h-4 w-4 rounded-full border border-black/15"
                    style={{ backgroundColor: customColor }}
                    aria-hidden="true"
                  />
                  <Pipette className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Custom</span>
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => handleCustomColorChange(e.target.value)}
                    onClick={() => soundEngine.playToolSelect()}
                    aria-label="Custom colour picker"
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </section>
        </main>

        {/* Desktop Right Challenge Sidebar */}
        {mode === 'CHALLENGE' && (
          <aside className="hidden w-[290px] shrink-0 flex-col overflow-y-auto border-l border-[#EADCF7] bg-white p-4 lg:flex xl:w-[310px]">
            {renderChallengePanelContent()}
          </aside>
        )}
      </div>

      {/* Mobile Challenge Reference Slide-Over Drawer */}
      {mode === 'CHALLENGE' && mobileRefOpen && (
        <div
          className="fixed inset-0 z-30 flex justify-end bg-[#231932]/40 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Challenge reference guide"
        >
          <div className="flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-[#231932]">
                Challenge Guide
              </span>
              <button
                type="button"
                onClick={() => setMobileRefOpen(false)}
                aria-label="Close challenge guide"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EADCF7] text-[#4C3A62]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1">{renderChallengePanelContent()}</div>
          </div>
        </div>
      )}

      {/* Challenge Status Modals (Pause, Time Up, Level Complete, Grand Victory, Game Over) */}
      {mode === 'CHALLENGE' && (
        <ChallengeModals
          status={challengeStatus}
          level={currentLevel}
          score={score}
          highScore={highScore}
          lives={lives}
          latestArtworkUrl={latestArtworkUrl}
          completedArtworks={completedArtworks}
          onResume={togglePause}
          onRetryKeepCanvas={handleRetryKeepCanvas}
          onRetryClearCanvas={handleRetryClearCanvas}
          onNextLevel={handleNextLevel}
          onRestartChallenge={() => {
            soundEngine.playToolSelect();
            resetChallengeSession();
          }}
          onSwitchToFree={() => {
            soundEngine.playToolSelect();
            onModeChange('FREE');
          }}
          onGoHome={onGoHome}
          onSaveLatestArtwork={handleSaveLatestArtwork}
        />
      )}
    </div>
  );
};
