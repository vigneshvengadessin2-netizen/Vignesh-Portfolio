import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PixelButton } from '@/components/common/PixelButton';
import { PixelCard } from '@/components/common/PixelCard';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { FlipGameLogo } from '@/components/common/FlipGameLogo';

describe('Retro UI Components', () => {
  describe('PixelButton', () => {
    it('renders with button text and fires onClick', () => {
      const handleClick = vi.fn();
      render(
        <PixelButton variant="cyan" onClick={handleClick}>
          START GAME
        </PixelButton>
      );

      const button = screen.getByRole('button', { name: /start game/i });
      expect(button).toBeInTheDocument();
      fireEvent.click(button);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('does not fire onClick when disabled', () => {
      const handleClick = vi.fn();
      render(
        <PixelButton disabled onClick={handleClick}>
          DISABLED
        </PixelButton>
      );

      const button = screen.getByRole('button', { name: /disabled/i });
      expect(button).toBeDisabled();
      fireEvent.click(button);
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('PixelCard', () => {
    it('renders title, badge, and content', () => {
      render(
        <PixelCard title="LEADERBOARD" badge="TOP 10" borderColor="yellow">
          <div>Player 1 - 100pts</div>
        </PixelCard>
      );

      expect(screen.getByText('LEADERBOARD')).toBeInTheDocument();
      expect(screen.getByText('TOP 10')).toBeInTheDocument();
      expect(screen.getByText('Player 1 - 100pts')).toBeInTheDocument();
    });
  });

  describe('ConnectionIndicator', () => {
    it('displays correct label for online and offline states', () => {
      const { rerender } = render(<ConnectionIndicator status="online" />);
      expect(screen.getByRole('status')).toHaveTextContent('ONLINE');

      rerender(<ConnectionIndicator status="offline" />);
      expect(screen.getByRole('status')).toHaveTextContent('OFFLINE');
    });
  });

  describe('FlipGameLogo', () => {
    it('renders the FLIPGAME wordmark', () => {
      render(<FlipGameLogo size="md" animated={false} />);
      expect(screen.getByText('FLIPGAME')).toBeInTheDocument();
      expect(screen.getByText('F')).toBeInTheDocument();
    });
  });
});
