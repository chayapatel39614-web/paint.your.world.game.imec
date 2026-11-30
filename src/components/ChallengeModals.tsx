import React from 'react';
import {
  Play,
  RotateCcw,
  Home,
  ArrowRight,
  Download,
  Heart,
  Trophy,
  Award,
  Paintbrush,
  Clock,
} from 'lucide-react';
import { ChallengeLevel, ChallengeStatus, CompletedArtwork } from '../types';
import { POINTS_PER_CHALLENGE, STARTING_LIVES } from '../data/studioData';

interface ChallengeModalsProps {
  status: ChallengeStatus;
  level: ChallengeLevel;
  score: number;
  highScore: number;
  lives: number;
  latestArtworkUrl: string;
  completedArtworks: CompletedArtwork[];
  onResume: () => void;
  onRetryKeepCanvas: () => void;
  onRetryClearCanvas: () => void;
  onNextLevel: () => void;
  onRestartChallenge: () => void;
  onSwitchToFree: () => void;
  onGoHome: () => void;
  onSaveLatestArtwork: () => void;
}

export const ChallengeModals: React.FC<ChallengeModalsProps> = ({
  status,
  level,
  score,
  highScore,
  lives,
  latestArtworkUrl,
  completedArtworks,
  onResume,
  onRetryKeepCanvas,
  onRetryClearCanvas,
  onNextLevel,
  onRestartChallenge,
  onSwitchToFree,
  onGoHome,
  onSaveLatestArtwork,
}) => {
  if (status === 'PLAYING') return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#231932]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      {/* PAUSED MODAL */}
      {status === 'PAUSED' && (
        <div className="w-full max-w-md rounded-3xl border border-[#E9DCF7] bg-white p-7 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3E8FF] text-[#7E22CE]">
            <Play className="h-6 w-6 fill-current" aria-hidden="true" />
          </div>
          <h2
            className="mt-4 text-2xl font-bold text-[#231932]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Studio Paused
          </h2>
          <p className="mt-2 text-sm text-[#5F4E73]">
            Your timer is safely paused on Level {level.level}: {level.shortTitle}. Press Space or click Resume whenever you are ready.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#7E22CE] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#6B21A8] whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Resume Challenge</span>
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onRestartChallenge}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E5D5F5] bg-[#FAF7FD] px-4 py-2 text-sm font-medium text-[#3B2654] transition-colors hover:bg-[#F3E8FF] whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Restart</span>
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E5D5F5] bg-white px-4 py-2 text-sm font-medium text-[#3B2654] transition-colors hover:bg-[#FAF7FD] whitespace-nowrap"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Main Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TIME UP / LOST A LIFE MODAL */}
      {status === 'LIFE_LOST' && (
        <div className="w-full max-w-md rounded-3xl border border-[#FBCFE8] bg-white p-7 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCE7F3] text-[#BE185D]">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2
            className="mt-4 text-2xl font-bold text-[#231932]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Time&apos;s Up!
          </h2>
          <p className="mt-2 text-sm text-[#5F4E73]">
            The 90-second timer reached zero, so you lost one life. You still have{' '}
            <span className="font-semibold text-[#BE185D]">
              {lives} {lives === 1 ? 'life' : 'lives'}
            </span>{' '}
            left to finish your {level.shortTitle}.
          </p>

          <div className="mt-4 flex items-center justify-center gap-2">
            {Array.from({ length: STARTING_LIVES }).map((_, idx) => (
              <Heart
                key={idx}
                className={`h-6 w-6 ${
                  idx < lives
                    ? 'fill-[#EC4899] text-[#EC4899]'
                    : 'fill-transparent text-[#DDD6FE]'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onRetryKeepCanvas}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#7E22CE] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#6B21A8] whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Keep Painting (+90s)</span>
            </button>
            <button
              type="button"
              onClick={onRetryClearCanvas}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5D5F5] bg-[#FAF7FD] px-5 py-2 text-sm font-medium text-[#3B2654] transition-colors hover:bg-[#F3E8FF] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Fresh Canvas (+90s)</span>
            </button>
          </div>
        </div>
      )}

      {/* LEVEL COMPLETE CONGRATULATION MODAL */}
      {status === 'LEVEL_COMPLETE' && (
        <div className="w-full max-w-lg rounded-3xl border border-[#F3E8FF] bg-white p-7 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#B4830E]">
            <Trophy className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="mt-3 text-xs font-semibold text-[#B4830E]">
            Level {level.level} Complete · +{POINTS_PER_CHALLENGE} Points
          </p>
          <h2
            className="mt-1 text-3xl font-bold text-[#231932]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {level.congratsTitle}
          </h2>
          <p className="mt-2 text-sm text-[#5F4E73]">{level.congratsMessage}</p>

          {latestArtworkUrl && (
            <div className="mx-auto mt-5 overflow-hidden rounded-2xl border border-[#EADCF7] bg-[#FAF7FD] p-2">
              <img
                src={latestArtworkUrl}
                alt={`Your completed ${level.shortTitle} painting`}
                className="mx-auto aspect-[3/2] max-h-48 w-full rounded-xl bg-white object-contain"
              />
            </div>
          )}

          <div className="mt-4 flex items-center justify-center gap-4 text-sm text-[#5B4970]">
            <span>
              Score:{' '}
              <strong className="font-mono text-[#6B21A8] tabular-nums">{score}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              High Score:{' '}
              <strong className="font-mono text-[#B4830E] tabular-nums">{highScore}</strong>
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onSaveLatestArtwork}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#E5D5F5] bg-[#FAF7FD] px-4 py-2.5 text-sm font-semibold text-[#3B2654] transition-colors hover:bg-[#F3E8FF] whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Save PNG</span>
            </button>
            <button
              type="button"
              onClick={onNextLevel}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7E22CE] to-[#C026D3] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:brightness-105 whitespace-nowrap"
            >
              <span>Next Level</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* ALL 3 LEVELS COMPLETED GRAND VICTORY MODAL */}
      {status === 'ALL_COMPLETE' && (
        <div className="w-full max-w-2xl rounded-3xl border border-[#F3E8FF] bg-white p-7 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#B4830E]">
            <Award className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="mt-3 text-xs font-semibold text-[#B4830E]">
            All 3 Challenges Complete
          </p>
          <h2
            className="mt-1 text-3xl font-bold text-[#231932]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Congratulations, Master Artist!
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5F4E73]">
            You completed the Flower, Butterfly, and Nature Landscape challenges and built your very own studio gallery.
          </p>

          <div className="mt-4 flex items-center justify-center gap-5 text-sm text-[#4C3A62]">
            <span>
              Final Score:{' '}
              <strong className="font-mono text-base text-[#6B21A8] tabular-nums">
                {score} pts
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              High Score:{' '}
              <strong className="font-mono text-base text-[#B4830E] tabular-nums">
                {highScore} pts
              </strong>
            </span>
          </div>

          {completedArtworks.length > 0 && (
            <div className="mt-5 grid grid-cols-3 gap-3">
              {completedArtworks.map((art) => (
                <div
                  key={art.level}
                  className="overflow-hidden rounded-xl border border-[#EADCF7] bg-[#FAF7FD] p-1.5"
                >
                  <img
                    src={art.dataUrl}
                    alt={art.title}
                    className="aspect-[3/2] w-full rounded-lg bg-white object-contain"
                  />
                  <p className="mt-1.5 truncate text-xs font-medium text-[#4C3A62]">
                    {art.title}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onRestartChallenge}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7E22CE] to-[#C026D3] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:brightness-105 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={onSwitchToFree}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E5D5F5] bg-[#FAF7FD] px-5 py-2.5 text-sm font-semibold text-[#3B2654] transition-colors hover:bg-[#F3E8FF] whitespace-nowrap"
            >
              <Paintbrush className="h-4 w-4" aria-hidden="true" />
              <span>Free Painting</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E5D5F5] bg-white px-5 py-2.5 text-sm font-medium text-[#3B2654] transition-colors hover:bg-[#FAF7FD] whitespace-nowrap"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      )}

      {/* GAME OVER MODAL */}
      {status === 'GAME_OVER' && (
        <div className="w-full max-w-md rounded-3xl border border-[#FBCFE8] bg-white p-7 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCE7F3] text-[#BE185D]">
            <Heart className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2
            className="mt-4 text-3xl font-bold text-[#231932]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Game Over
          </h2>
          <p className="mt-2 text-sm text-[#5F4E73]">
            You ran out of lives on Level {level.level}. Great creative effort — pick up your brush and give it another try!
          </p>

          <div className="mt-5 flex items-center justify-center gap-5 rounded-2xl bg-[#FAF7FD] py-3.5 text-sm text-[#4C3A62]">
            <div>
              <p className="text-xs text-[#6B5A80]">Final Score</p>
              <p className="font-mono text-xl font-bold text-[#6B21A8] tabular-nums">
                {score} pts
              </p>
            </div>
            <div className="h-8 w-px bg-[#E5D5F5]" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#6B5A80]">High Score</p>
              <p className="font-mono text-xl font-bold text-[#B4830E] tabular-nums">
                {highScore} pts
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onRestartChallenge}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7E22CE] to-[#C026D3] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:brightness-105 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restart Challenge</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5D5F5] bg-white px-5 py-2 text-sm font-medium text-[#3B2654] transition-colors hover:bg-[#FAF7FD] whitespace-nowrap"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Back to Start</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
