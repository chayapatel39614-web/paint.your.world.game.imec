const HIGH_SCORE_KEY = 'paint_your_world_high_score';
const SOUND_PREF_KEY = 'paint_your_world_sound_enabled';

export function loadHighScore(): number {
  try {
    const raw = window.localStorage.getItem(HIGH_SCORE_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): number {
  const safeScore = Math.max(0, Math.floor(score));
  const current = loadHighScore();
  const nextBest = Math.max(current, safeScore);
  try {
    window.localStorage.setItem(HIGH_SCORE_KEY, String(nextBest));
  } catch {
    // Ignore storage quota or private mode failures
  }
  return nextBest;
}

export function loadSoundEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, String(enabled));
  } catch {
    // Ignore storage failures
  }
}
