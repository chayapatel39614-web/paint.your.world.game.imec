import React, { useState } from 'react';
import {
  Palette,
  Trophy,
  Play,
  Volume2,
  VolumeX,
  Paintbrush,
  Award,
  Check,
} from 'lucide-react';
import { HERO_STUDIO_IMAGE } from '../data/studioData';
import { GameMode } from '../types';

interface StartScreenProps {
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onStartGame: (mode: GameMode) => void;
  highScore: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  selectedMode,
  onSelectMode,
  onStartGame,
  highScore,
  soundEnabled,
  onToggleSound,
}) => {
  const [heroLoaded, setHeroLoaded] = useState(true);

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#FAF7FD] text-[#231932]">
      {/* Artistic Studio Background Layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {heroLoaded ? (
          <img
            src={HERO_STUDIO_IMAGE}
            alt="Artistic painting studio desk with wooden paint brushes, ceramic palette, and colourful splashes"
            referrerPolicy="no-referrer"
            onError={() => setHeroLoaded(false)}
            className="h-full w-full object-cover object-center opacity-95"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_15%_20%,#FCE7F3_0%,transparent_45%),radial-gradient(circle_at_85%_18%,#E9D5FF_0%,transparent_45%),radial-gradient(circle_at_80%_82%,#FEF3C7_0%,transparent_40%),linear-gradient(135deg,#FAF7FD_0%,#F6EEFA_100%)]" />
        )}
        {/* Soft center luminous scrim for effortless typography legibility */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.88)_0%,rgba(253,248,255,0.74)_48%,rgba(246,238,252,0.42)_100%)]" />
      </div>

      {/* Top Studio Header Bar (3-zone minimal contract) */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6B21A8] text-white shadow-sm">
            <Palette className="h-5 w-5" aria-hidden="true" />
          </span>
          <span
            className="text-lg font-bold tracking-tight text-[#231932]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Paint Your World
          </span>
        </div>

        <div className="hidden items-center gap-3 text-sm text-[#5B4970] sm:flex">
          <Award className="h-4 w-4 text-[#B8901E]" aria-hidden="true" />
          <span>Best Challenge Score</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-semibold text-[#6B21A8] tabular-nums">
            {highScore} pts
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E7D8F5] bg-white/90 px-3.5 py-2 text-sm font-medium text-[#3B2654] shadow-xs backdrop-blur-xs transition-colors hover:bg-[#FAF5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE] whitespace-nowrap shrink-0"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-4 w-4 text-[#7E22CE]" aria-hidden="true" />
              <span>Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 text-[#8B7AA0]" aria-hidden="true" />
              <span>Sound Off</span>
            </>
          )}
        </button>
      </header>

      {/* Main Center Composition */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 py-6 text-center sm:px-8 sm:py-10">
        <div className="w-full max-w-2xl rounded-3xl border border-white/80 bg-white/82 p-6 shadow-[0_24px_60px_-20px_rgba(88,28,135,0.18)] backdrop-blur-md sm:p-10">
          {/* Quiet Kicker */}
          <p className="text-sm font-medium text-[#7E22CE]">
            Creative Digital Painting Studio
          </p>

          {/* Game Name */}
          <h1
            className="mt-2 text-balance text-4xl font-bold tracking-tight text-[#231932] sm:text-6xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Paint Your World
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-[#57456C]">
            Pick up your brush, blend vibrant studio colours, and express your creativity across a crisp canvas or timed art challenges.
          </p>

          {/* Mobile High Score Line */}
          <div className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-[#5B4970] sm:hidden">
            <Award className="h-3.5 w-3.5 text-[#B8901E]" aria-hidden="true" />
            <span>High Score</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-[#6B21A8] tabular-nums">
              {highScore} pts
            </span>
          </div>

          {/* Two Mode Options: Free Painting & Painting Challenge */}
          <div
            className="mt-7 grid grid-cols-1 gap-4 text-left sm:grid-cols-2"
            role="radiogroup"
            aria-label="Choose painting mode"
          >
            {/* Option 1: Free Painting */}
            <button
              type="button"
              role="radio"
              aria-checked={selectedMode === 'FREE'}
              onClick={() => onSelectMode('FREE')}
              onDoubleClick={() => onStartGame('FREE')}
              className={`group relative flex flex-col justify-between rounded-2xl border-2 p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE] ${
                selectedMode === 'FREE'
                  ? 'border-[#7E22CE] bg-[#FCF8FF] shadow-md'
                  : 'border-[#EDE2F7] bg-white/95 hover:border-[#D3B6EE] hover:bg-[#FEFCFF]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                    selectedMode === 'FREE'
                      ? 'bg-[#7E22CE] text-white'
                      : 'bg-[#FCE7F3] text-[#BE185D]'
                  }`}
                >
                  <Paintbrush className="h-5 w-5" aria-hidden="true" />
                </span>
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                    selectedMode === 'FREE'
                      ? 'border-[#7E22CE] bg-[#7E22CE] text-white'
                      : 'border-[#D8C5EC] bg-white text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="mt-4">
                <h2 className="text-lg font-bold text-[#231932]">Free Painting</h2>
                <p className="mt-1 text-sm leading-snug text-[#5F4E73]">
                  Open studio with 16+ colours, brushes, pencil, and no timer. Save your art anytime.
                </p>
              </div>
            </button>

            {/* Option 2: Painting Challenge */}
            <button
              type="button"
              role="radio"
              aria-checked={selectedMode === 'CHALLENGE'}
              onClick={() => onSelectMode('CHALLENGE')}
              onDoubleClick={() => onStartGame('CHALLENGE')}
              className={`group relative flex flex-col justify-between rounded-2xl border-2 p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE] ${
                selectedMode === 'CHALLENGE'
                  ? 'border-[#7E22CE] bg-[#FCF8FF] shadow-md'
                  : 'border-[#EDE2F7] bg-white/95 hover:border-[#D3B6EE] hover:bg-[#FEFCFF]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                    selectedMode === 'CHALLENGE'
                      ? 'bg-[#7E22CE] text-white'
                      : 'bg-[#FEF3C7] text-[#B4830E]'
                  }`}
                >
                  <Trophy className="h-5 w-5" aria-hidden="true" />
                </span>
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border transition-colors ${
                    selectedMode === 'CHALLENGE'
                      ? 'border-[#7E22CE] bg-[#7E22CE] text-white'
                      : 'border-[#D8C5EC] bg-white text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="mt-4">
                <h2 className="text-lg font-bold text-[#231932]">Painting Challenge</h2>
                <p className="mt-1 text-sm leading-snug text-[#5F4E73]">
                  3 guided art levels · 90s per level · 3 lives · Earn points and beat your high score.
                </p>
              </div>
            </button>
          </div>

          {/* Large Primary Start Game Button */}
          <div className="mt-7 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => onStartGame(selectedMode)}
              className="inline-flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#7E22CE] via-[#9333EA] to-[#C026D3] px-8 py-3.5 text-lg font-bold text-white shadow-[0_14px_30px_-10px_rgba(126,34,206,0.55)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE] sm:w-auto sm:min-w-[270px] whitespace-nowrap"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              <span>Start Game</span>
            </button>

            <p className="text-xs text-[#6B5A80]">
              Starting in{' '}
              <span className="font-semibold text-[#6B21A8]">
                {selectedMode === 'FREE' ? 'Free Painting' : 'Painting Challenge'}
              </span>{' '}
              · Mouse &amp; touch ready
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
