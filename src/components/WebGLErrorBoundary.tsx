import { Component, type ErrorInfo, type ReactNode } from 'react';
import { FallbackGarden2D } from './FallbackGarden2D';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.warn('[Garden3D Fallback] Switching to 2D Storybook Mode:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return <FallbackGarden2D />;
    }
    return this.props.children;
  }
}
