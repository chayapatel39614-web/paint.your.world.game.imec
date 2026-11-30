/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { GameMode, GameScreen } from './types';
import { StartScreen } from './components/StartScreen';
import { StudioWorkspace } from './components/StudioWorkspace';
import {
  loadHighScore,
  loadSoundEnabled,
  saveHighScore,
  saveSoundEnabled,
} from './utils/storage';
import { soundEngine } from './utils/soundEffects';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('START');
  const [mode, setMode] = useState<GameMode>('CHALLENGE');
  const [highScore, setHighScore] = useState<number>(() => loadHighScore());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadSoundEnabled()
  );

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      saveSoundEnabled(next);
      if (next) {
        soundEngine.playColorSelect(3);
      }
      return next;
    });
  }, []);

  const handleSelectMode = useCallback((nextMode: GameMode) => {
    setMode(nextMode);
    soundEngine.playToolSelect();
  }, []);

  const handleStartGame = useCallback((chosenMode: GameMode) => {
    setMode(chosenMode);
    soundEngine.playColorSelect(5);
    setScreen('STUDIO');
  }, []);

  const handleUpdateHighScore = useCallback((candidateScore: number) => {
    const updated = saveHighScore(candidateScore);
    setHighScore(updated);
  }, []);

  const handleGoHome = useCallback(() => {
    soundEngine.playToolSelect();
    setScreen('START');
  }, []);

  if (screen === 'START') {
    return (
      <StartScreen
        selectedMode={mode}
        onSelectMode={handleSelectMode}
        onStartGame={handleStartGame}
        highScore={highScore}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />
    );
  }

  return (
    <StudioWorkspace
      mode={mode}
      onModeChange={setMode}
      onGoHome={handleGoHome}
      highScore={highScore}
      onUpdateHighScore={handleUpdateHighScore}
      soundEnabled={soundEnabled}
      onToggleSound={handleToggleSound}
    />
  );
}
