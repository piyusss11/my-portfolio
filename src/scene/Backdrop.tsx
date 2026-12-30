import { Component, lazy, ReactNode, Suspense } from "react";

const Scene = lazy(() => import("./Scene"));

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface BackdropProps {
  paused: boolean;
  onError: () => void;
}

// One canvas for the whole page, fixed behind the real HTML content.
const Backdrop = ({ paused, onError }: BackdropProps) => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-lvh">
    <SceneBoundary onError={onError}>
      <Suspense fallback={null}>
        <Scene paused={paused} />
      </Suspense>
    </SceneBoundary>
  </div>
);

export default Backdrop;
