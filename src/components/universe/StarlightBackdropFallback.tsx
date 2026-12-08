import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useUniverseStore } from '../../state/useUniverseStore';

export function StarlightBackdropFallback() {
  const theme = useUniverseStore((s) => s.config.theme);
  const secretRevealed = useUniverseStore((s) => s.progress.secretRevealed);
  const secretWord = useUniverseStore((s) => s.config.finalRoom.secretRevealWord);
  const chapter = useUniverseStore((s) => s.progress.currentChapter);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${theme.burgundy}88, ${theme.midnight} 74%)`,
      }}
    >
      {/* Twinkling starfield fallback */}
      <svg className="h-full w-full opacity-75" xmlns="http://www.w3.org/2000/svg">
        {Array.from({ length: 80 }, (_, i) => (
          <circle
            key={i}
            cx={`${(i * 19.7) % 100}%`}
            cy={`${(i * 31.3) % 100}%`}
            r={i % 4 === 0 ? 1.8 : 1.1}
            fill={i % 3 === 0 ? theme.gold : theme.cream}
            fillOpacity={0.35 + (i % 5) * 0.12}
          />
        ))}
      </svg>

      {chapter === 'final-room' && secretRevealed && (
        <div className="pointer-events-none fixed inset-x-0 top-28 flex justify-center">
          <p className="font-display text-5xl tracking-[0.25em] text-[#fae6ba] drop-shadow-[0_0_28px_rgba(214,177,107,0.85)] sm:text-7xl">
            {secretWord}
          </p>
        </div>
      )}
    </div>
  );
}

interface BoundaryProps {
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

export class FairytaleErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  public state: BoundaryState = { hasError: false };

  public static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.warn('[Universe 3D] Falling back to starlight backdrop:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return <StarlightBackdropFallback />;
    }
    return this.props.children;
  }
}
