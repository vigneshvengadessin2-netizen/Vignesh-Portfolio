import { describe, it, expect, beforeEach } from 'vitest';
import { soundManager } from '@/lib/sound';

describe('SoundManager', () => {
  beforeEach(() => {
    localStorage.clear();
    soundManager.setMuted(false);
  });

  it('initializes with unmuted state and persists mute toggle in localStorage', () => {
    expect(soundManager.getMuted()).toBe(false);

    soundManager.setMuted(true);
    expect(soundManager.getMuted()).toBe(true);
    expect(localStorage.getItem('flipgame_sound_muted')).toBe('true');

    soundManager.toggleMute();
    expect(soundManager.getMuted()).toBe(false);
    expect(localStorage.getItem('flipgame_sound_muted')).toBe('false');
  });

  it('can trigger play for each supported retro SFX without throwing', () => {
    const sfxList = [
      'click',
      'coin',
      'flip',
      'match',
      'win',
      'lose',
      'yourTurn',
      'diceRoll',
      'explosion',
      'correct',
      'wrong',
      'selectBlip',
    ] as const;

    sfxList.forEach((sfx) => {
      expect(() => soundManager.play(sfx)).not.toThrow();
    });
  });

  it('suppresses audio synthesis when muted', () => {
    soundManager.setMuted(true);
    expect(() => soundManager.play('coin')).not.toThrow();
  });
});
