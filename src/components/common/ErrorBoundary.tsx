import { Component, ErrorInfo, ReactNode } from 'react';
import { PixelButton } from '@/components/common/PixelButton';
import { PixelCard } from '@/components/common/PixelCard';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled FlipGame error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-retro-bg flex items-center justify-center p-4">
          <PixelCard
            borderColor="pink"
            className="max-w-md w-full text-center space-y-4"
          >
            <div className="font-arcade text-retro-pink text-2xl sm:text-3xl tracking-widest animate-retro-blink">
              GAME OVER
            </div>

            <p className="font-retro text-lg text-retro-muted">
              A GLITCH WAS DETECTED IN THE MATRIX. DON&apos;T PANIC, RESTART THE ARCADE MACHINE!
            </p>

            {this.state.error && (
              <div className="bg-retro-bg border-2 border-retro-border p-2 text-left text-xs font-mono text-retro-yellow overflow-x-auto max-h-32">
                {this.state.error.message}
              </div>
            )}

            <div className="pt-2">
              <PixelButton
                variant="yellow"
                size="md"
                onClick={this.handleReset}
                sound="coin"
                className="w-full"
              >
                INSERT COIN (RETRY)
              </PixelButton>
            </div>
          </PixelCard>
        </div>
      );
    }

    return this.props.children;
  }
}
