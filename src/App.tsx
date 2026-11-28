import { ErrorBoundary } from "./components/layout/ErrorBoundary";
import { HeroHeading } from "./components/hero/HeroHeading";

export function App() {
  return <ErrorBoundary><HeroHeading /></ErrorBoundary>;
}
