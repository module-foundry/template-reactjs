import { type TFunction } from "i18next";
import { Component, type ReactElement, type ReactNode } from "react";

interface FatalBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface FatalBoundaryState {
  failed: boolean;
}

interface StartupFallbackProps {
  browser: Window;
  t?: TFunction;
}

export class FatalBoundary extends Component<FatalBoundaryProps, FatalBoundaryState> {
  state: FatalBoundaryState = { failed: false };

  static getDerivedStateFromError(): FatalBoundaryState {
    return { failed: true };
  }

  render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export const StartupFallback = ({ browser, t }: StartupFallbackProps): ReactElement => (
  <main role="alert">
    <h1>{t ? t(($) => $.app.startupError) : "The app could not start."}</h1>
    <button type="button" onClick={() => browser.location.reload()}>
      {t ? t(($) => $.app.reload) : "Reload"}
    </button>
  </main>
);
